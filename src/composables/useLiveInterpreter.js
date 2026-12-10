// Intérprete en vivo con Soniox: transcribe lo que se dice en el idioma `from` y lo traduce al
// idioma `to` mientras se habla (texto provisional que se va corrigiendo hasta quedar fijo).
// La conexión (clave temporal, micrófono, WebSocket) está en lib/sonioxStream.js.
//
// El idioma de entrada se fija a mano (language_hints + language_hints_strict): la detección
// automática falla con los acentos. Soniox marca el fin de cada frase cuando se deja de hablar
// (como mucho `pauseMs` después): cada frase es una tarjeta con su original y su traducción.
//
// Cada vez que se pulsa "escuchar" empieza una sesión nueva (con su par de idiomas); el historial
// de la conversación es la lista de sesiones.
//
//   const { sessions, status, error, start, stop, clear } = useLiveInterpreter()
//   start({ from: 'es', to: 'ja', pauseMs: 1000 })
//   sessions: [{ id, from, to, segments: [{ original, translation, partial }] }]
//   status: 'idle' | 'connecting' | 'listening' | 'stopping'
//   error: '' | 'missing-key' | 'mic-denied' | 'mic-unavailable' | 'network' | 'soniox'
// Si la app pasa a segundo plano, se detiene sola.
import { computed, onUnmounted, ref, shallowRef, triggerRef } from 'vue'
import { useEventListener } from '@vueuse/core'
import { CONTROL_TOKENS, openSonioxStream } from '@/lib/sonioxStream'

/**
 * Agrupa los tokens en frases. Una frase termina con el fin de frase de Soniox (<end>/<fin>); su
 * traducción puede llegar a trozos, mezclada con el original, o justo después del fin de frase,
 * así que la frase nueva solo empieza cuando vuelve a llegar texto original.
 */
export function toSegments(tokens) {
  const segments = []
  let seg = null
  let ended = true
  for (const tok of tokens) {
    if (CONTROL_TOKENS.has(tok.text)) {
      ended = true
      continue
    }
    const isTranslation = tok.translation_status === 'translation'
    if (!seg || (!isTranslation && ended)) {
      seg = { original: '', translation: '', partial: false }
      segments.push(seg)
      ended = false
    }
    if (isTranslation) seg.translation += tok.text
    else seg.original += tok.text
    if (!tok.is_final) seg.partial = true
  }
  for (const s of segments) {
    s.original = s.original.trim()
    s.translation = s.translation.trim()
  }
  return segments.filter((s) => s.original || s.translation)
}

export function useLiveInterpreter() {
  const status = ref('idle')
  const error = ref('')
  /** Sesiones: { id, from, to, final: token[], partial: token[] } (tokens crudos de Soniox) */
  const raw = shallowRef([])

  let stream = null
  let current = null
  let run = 0 // descarta respuestas de un intento anterior

  const sessions = computed(() =>
    raw.value.map((s) => ({ id: s.id, from: s.from, to: s.to, segments: toSegments([...s.final, ...s.partial]) })),
  )

  async function start({ from, to, pauseMs = 1000 }) {
    if (status.value !== 'idle') await stop()
    const id = ++run
    error.value = ''
    status.value = 'connecting'
    const session = { id: Date.now(), from, to, final: [], partial: [] }

    try {
      const s = await openSonioxStream(
        {
          language_hints: [from],
          language_hints_strict: true,
          enable_endpoint_detection: true,
          max_endpoint_delay_ms: pauseMs,
          translation: { type: 'one_way', target_language: to },
        },
        {
          onMessage(msg) {
            if (id !== run || (!msg.tokens?.length && !session.partial.length)) return
            // Los finales llegan una sola vez (se acumulan); los provisionales se reemplazan
            session.final.push(...(msg.tokens?.filter((t) => t.is_final) ?? []))
            session.partial = msg.tokens?.filter((t) => !t.is_final) ?? []
            triggerRef(raw)
          },
          onError(code) {
            if (id === run) error.value = code
          },
          onClose() {
            if (id !== run) return
            stream = null
            status.value = 'idle'
          },
        },
      )
      if (id !== run) return s.close() // se canceló mientras conectaba
      stream = s
      current = session
      raw.value = [...raw.value, session]
      status.value = 'listening'
    } catch (err) {
      if (id !== run) return
      error.value = err.message
      status.value = 'idle'
    }
  }

  /** Detiene el micrófono y espera a que Soniox entregue lo último */
  async function stop() {
    if (!stream) {
      run++ // si estaba conectando, ese intento se descarta
      status.value = 'idle'
      return
    }
    status.value = 'stopping'
    await stream.finish()
  }

  function clear() {
    raw.value = status.value === 'idle' ? [] : raw.value.filter((s) => s === current)
  }

  // Al cambiar de app o de pestaña (la PWA sigue viva en segundo plano) se detiene: el micrófono
  // no se queda grabando y al volver no hay una conexión a medias. Lo ya traducido se conserva.
  useEventListener(document, 'visibilitychange', () => {
    if (document.visibilityState === 'hidden' && status.value !== 'idle') stop()
  })

  onUnmounted(() => {
    run++
    stream?.close()
  })

  return { sessions, status, error, start, stop, clear }
}
