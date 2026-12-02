import { ref, computed, onUnmounted, getCurrentInstance } from 'vue'

const SpeechRecognition =
  typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

// En móvil el reconocimiento a veces no arranca ni avisa nada (permiso pendiente, audio ocupado
// por otra reproducción…), o no detecta el final del habla. Estos tiempos evitan que el
// micrófono se quede "escuchando" para siempre.
const START_TIMEOUT_MS = 5000 // si no confirma que empezó, se cancela
const SILENCE_TIMEOUT_MS = 8000 // si empezó pero no llega nada, se detiene
// Si se cierra casi al instante sin oír nada (típico en móvil: audio ocupado o primer intento tras
// dar el permiso), se reintenta una vez; si vuelve a pasar, se informa con la secuencia de eventos
const QUICK_END_MS = 1500

/**
 * Dictado por voz con la Web Speech API del navegador (gratis; Chrome/Edge/Safari).
 * @param {object} options
 * @param {string} [options.lang] idioma a reconocer (por defecto japonés)
 * @param {(text: string) => void} [options.onInterim] texto parcial mientras habla
 * @param {(text: string) => void} [options.onFinal] texto final al terminar de hablar
 *
 * status: 'idle' | 'starting' (pedido, esperando al navegador) | 'listening'
 * error: código de la Web Speech API ('not-allowed', 'audio-capture', 'service-not-allowed',
 *        'network', 'language-not-supported'…), 'start-timeout' si nunca arrancó o
 *        'ended-early' si se cerró al instante sin oír nada (ver `trace`).
 * trace: secuencia de eventos del último intento (p. ej. "start → error:aborted → end"),
 *        para diagnosticar en el dispositivo.
 */
export function useSpeechRecognition({ lang = 'ja-JP', onInterim, onFinal } = {}) {
  const isSupported = Boolean(SpeechRecognition)
  const status = ref('idle')
  const isListening = computed(() => status.value !== 'idle')
  const error = ref('')
  const trace = ref('')
  let recognition = null
  let events = []
  let startedAt = 0
  let heardSomething = false
  let retried = false
  let timer = null
  let finalText = ''

  function arm(ms, onTimeout) {
    clearTimeout(timer)
    timer = setTimeout(onTimeout, ms)
  }

  /** Deja todo en reposo aunque el navegador nunca mande "end" */
  function cleanup() {
    clearTimeout(timer)
    if (recognition) {
      for (const ev of ['start', 'result', 'error', 'end', 'speechend', 'speechstart', 'soundstart', 'audiostart']) {
        recognition[`on${ev}`] = null
      }
    }
    recognition = null
    status.value = 'idle'
  }

  function finish() {
    const text = finalText.trim()
    const quick = Date.now() - startedAt < QUICK_END_MS
    cleanup()
    if (text) return onFinal?.(text)
    // Cerrado al instante sin oír nada y sin un error ya informado
    if (quick && !heardSomething && !error.value) {
      if (!retried) {
        retried = true
        return setTimeout(() => begin(), 300)
      }
      trace.value = events.join(' → ')
      console.warn('[useSpeechRecognition] Se cerró sin escuchar:', trace.value)
      error.value = 'ended-early'
    }
  }

  function start() {
    if (!isSupported || status.value !== 'idle') return
    error.value = ''
    trace.value = ''
    retried = false
    begin()
  }

  function begin() {
    if (status.value !== 'idle') return
    finalText = ''
    events = []
    heardSomething = false
    startedAt = Date.now()

    const rec = new SpeechRecognition()
    recognition = rec
    rec.lang = lang
    rec.interimResults = true
    rec.continuous = false // se detiene solo al dejar de hablar

    const log = (name) => events.push(name)
    rec.onaudiostart = () => log('audiostart')
    rec.onsoundstart = () => {
      log('soundstart')
      heardSomething = true
    }
    rec.onspeechstart = () => {
      log('speechstart')
      heardSomething = true
    }
    rec.onstart = () => {
      log('start')
      status.value = 'listening'
      arm(SILENCE_TIMEOUT_MS, () => rec.stop())
    }
    rec.onresult = (event) => {
      log('result')
      heardSomething = true
      let interim = ''
      finalText = ''
      for (const result of event.results) {
        if (result.isFinal) finalText += result[0].transcript
        else interim += result[0].transcript
      }
      onInterim?.(finalText + interim)
      arm(SILENCE_TIMEOUT_MS, () => rec.stop()) // mientras llegue texto, sigue escuchando
    }
    // En Android ayuda a cerrar en cuanto se deja de hablar
    rec.onspeechend = () => {
      log('speechend')
      rec.stop()
    }
    rec.onerror = (event) => {
      log(`error:${event.error}`)
      // 'no-speech' y 'aborted' son normales (silencio o detenido a mano)
      if (!['no-speech', 'aborted'].includes(event.error)) error.value = event.error
    }
    rec.onend = () => {
      log('end')
      finish()
    }

    status.value = 'starting'
    // Si el navegador no confirma que empezó, se cancela y se avisa
    arm(START_TIMEOUT_MS, () => {
      if (status.value !== 'starting') return
      error.value = 'start-timeout'
      try {
        rec.abort()
      } catch {
        /* ya estaba detenido */
      }
      cleanup()
    })

    try {
      rec.start()
    } catch (err) {
      console.error('[useSpeechRecognition] No se pudo iniciar:', err)
      error.value = 'start-failed'
      cleanup()
    }
  }

  /** Termina el dictado y envía lo reconocido */
  function stop() {
    if (status.value === 'starting') return abort()
    recognition?.stop()
    // Por si el navegador no manda "end" tras detenerlo
    arm(1500, finish)
  }

  /** Cancela sin enviar nada */
  function abort() {
    finalText = ''
    retried = true // cancelado a mano: sin reintento
    try {
      recognition?.abort()
    } catch {
      /* ya estaba detenido */
    }
    cleanup()
  }

  if (getCurrentInstance()) onUnmounted(abort)

  return { isSupported, status, isListening, error, trace, start, stop, abort }
}
