// Dictado en japonés para el chat: graba mientras el micrófono está abierto y, al pulsar stop,
// entrega todo lo dicho como un solo texto (las pausas no cortan nada). El texto aparece en vivo
// mientras se habla.
//
// Usa Soniox (streaming sin fin de frase automático: la frase la cierra el usuario). Si Soniox no
// está disponible (sin clave o sin crédito), cae al dictado del navegador (Web Speech API) y lo
// sigue usando el resto de la sesión.
//
// Misma interfaz que useSpeechRecognition:
//   const mic = useDictation({ onInterim, onFinal })
//   mic.start() · mic.stop() (envía lo dicho) · mic.abort() (descarta)
//   status: 'idle' | 'starting' | 'listening' · isListening · error · trace · isSupported
//   error (Soniox, con los mismos códigos que el navegador): 'not-allowed' | 'audio-capture' |
//     'network' · (navegador): ver useSpeechRecognition
import { computed, getCurrentInstance, onUnmounted, ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { CONTROL_TOKENS, openSonioxStream } from '@/lib/sonioxStream'
import { useSpeechRecognition } from '@/composables/useSpeechRecognition'

/** Errores de Soniox → códigos del dictado del navegador (los avisos ya existen para estos) */
const ERROR_CODES = { 'mic-denied': 'not-allowed', 'mic-unavailable': 'audio-capture', network: 'network' }
/** Sin estos, se pasa al dictado del navegador */
const FALLBACK_ON = new Set(['missing-key', 'soniox'])

let sonioxUnavailable = false // para toda la sesión: no reintentar en cada pulsación

export function useDictation({ onInterim, onFinal } = {}) {
  const browser = useSpeechRecognition({ lang: 'ja-JP', onInterim, onFinal })
  const engine = ref(sonioxUnavailable ? 'browser' : 'soniox')

  const sStatus = ref('idle')
  const sError = ref('')
  let stream = null
  let run = 0
  let final = ''
  let partial = ''

  const text = () => (final + partial).trim()

  async function startSoniox() {
    const id = ++run
    sError.value = ''
    final = ''
    partial = ''
    sStatus.value = 'starting'
    try {
      const s = await openSonioxStream(
        { language_hints: ['ja'], language_hints_strict: true, enable_endpoint_detection: false },
        {
          onMessage(msg) {
            if (id !== run || !msg.tokens) return
            const words = msg.tokens.filter((t) => !CONTROL_TOKENS.has(t.text))
            final += words.filter((t) => t.is_final).map((t) => t.text).join('')
            partial = words.filter((t) => !t.is_final).map((t) => t.text).join('')
            onInterim?.(text())
          },
          onError(code) {
            if (id === run) sError.value = ERROR_CODES[code] ?? code
          },
          onClose() {
            if (id !== run) return
            stream = null
            sStatus.value = 'idle'
          },
        },
      )
      if (id !== run) return s.close()
      stream = s
      sStatus.value = 'listening'
    } catch (err) {
      if (id !== run) return
      sStatus.value = 'idle'
      if (FALLBACK_ON.has(err.message)) {
        console.warn('[useDictation] Soniox no disponible, se usa el dictado del navegador:', err.message)
        sonioxUnavailable = true
        engine.value = 'browser'
        if (browser.isSupported) browser.start()
        return
      }
      sError.value = ERROR_CODES[err.message] ?? err.message
    }
  }

  function start() {
    if (engine.value === 'browser') return browser.start()
    if (sStatus.value === 'idle') startSoniox()
  }

  /** Termina y envía lo dicho */
  async function stop() {
    if (engine.value === 'browser') return browser.stop()
    if (!stream) return abort() // aún conectando: no hay nada que enviar
    const id = run
    await stream.finish()
    if (id !== run) return
    const said = text()
    if (said) onFinal?.(said)
  }

  /** Descarta sin enviar */
  function abort() {
    browser.abort()
    run++
    stream?.close()
    stream = null
    sStatus.value = 'idle'
  }

  if (getCurrentInstance()) onUnmounted(abort)

  const status = computed(() => (engine.value === 'browser' ? browser.status.value : sStatus.value))
  // Al cambiar de app o de pestaña se cancela sin enviar: no se manda un mensaje a medias sin que
  // el usuario lo vea. Lo dicho hasta ahí queda en la caja de texto para revisarlo y enviarlo.
  useEventListener(document, 'visibilitychange', () => {
    if (document.visibilityState === 'hidden' && status.value !== 'idle') abort()
  })
  return {
    isSupported: true, // Soniox funciona en cualquier navegador con micrófono
    status,
    isListening: computed(() => status.value !== 'idle'),
    error: computed(() => (engine.value === 'browser' ? browser.error.value : sError.value)),
    trace: computed(() => (engine.value === 'browser' ? browser.trace.value : '')),
    start,
    stop,
    abort,
  }
}
