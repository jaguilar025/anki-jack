// Intérprete en vivo con Soniox: transcribe lo que se dice en el idioma `from` y lo traduce al
// idioma `to` mientras se habla (texto provisional que se va corrigiendo hasta quedar fijo).
//
// Flujo: el servidor da una clave temporal (/api/soniox/key) → el navegador abre el WebSocket
// de Soniox directamente → el micrófono se envía como PCM 16 bits mono (AudioWorklet), en trozos
// de ~100 ms. El idioma de entrada se fija a mano (language_hints + language_hints_strict):
// la detección automática falla con los acentos.
//
// Cada vez que se pulsa "escuchar" empieza una sesión nueva (con su par de idiomas); el historial
// de la conversación es la lista de sesiones.
//
//   const { sessions, status, error, start, stop } = useLiveInterpreter()
//   start({ from: 'es', to: 'ja' })
//   sessions: [{ id, from, to, segments: [{ original, translation, partial }] }]
//   status: 'idle' | 'connecting' | 'listening' | 'stopping'
//   error: '' | 'missing-key' | 'mic-denied' | 'mic-unavailable' | 'network' | 'soniox'
import { computed, onUnmounted, ref, shallowRef, triggerRef } from 'vue'

const WS_URL = 'wss://stt-rt.soniox.com/transcribe-websocket'
const MODEL = 'stt-rt-v6'
const SAMPLE_RATE = 16000
/** Tokens de control de Soniox (fin de frase, finalización): no son texto */
const CONTROL = new Set(['<end>', '<fin>'])

// Procesador del micrófono: Float32 → PCM Int16 y lo envía en trozos de ~100 ms
const WORKLET = `
class PcmChunker extends AudioWorkletProcessor {
  constructor() { super(); this.parts = []; this.length = 0 }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0]
    if (ch) {
      const out = new Int16Array(ch.length)
      for (let i = 0; i < ch.length; i++) {
        const s = Math.max(-1, Math.min(1, ch[i]))
        out[i] = s < 0 ? s * 0x8000 : s * 0x7fff
      }
      this.parts.push(out)
      this.length += out.length
      if (this.length >= sampleRate / 10) {
        const chunk = new Int16Array(this.length)
        let o = 0
        for (const p of this.parts) { chunk.set(p, o); o += p.length }
        this.parts = []
        this.length = 0
        this.port.postMessage(chunk.buffer, [chunk.buffer])
      }
    }
    return true
  }
}
registerProcessor('pcm-chunker', PcmChunker)
`

/**
 * Agrupa los tokens en segmentos: un bloque de original seguido de su traducción.
 * Soniox envía los tokens en orden (primero el original, luego su traducción), así que basta
 * con cortar cada vez que vuelve a aparecer texto original tras una traducción.
 */
function toSegments(tokens) {
  const segments = []
  let seg = null
  for (const tok of tokens) {
    if (CONTROL.has(tok.text)) continue
    const isTranslation = tok.translation_status === 'translation'
    if (!seg || (!isTranslation && seg.translation)) {
      seg = { original: '', translation: '', partial: false }
      segments.push(seg)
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

  let ws = null
  let audio = null // { ctx, stream, node, source }
  let current = null
  let finishTimer = null

  const sessions = computed(() =>
    raw.value.map((s) => ({ id: s.id, from: s.from, to: s.to, segments: toSegments([...s.final, ...s.partial]) })),
  )

  function stopAudio() {
    if (!audio) return
    audio.node.port.onmessage = null
    audio.source.disconnect()
    audio.node.disconnect()
    audio.stream.getTracks().forEach((t) => t.stop())
    audio.ctx.close().catch(() => {})
    audio = null
  }

  function closeSocket() {
    clearTimeout(finishTimer)
    if (ws) {
      ws.onmessage = ws.onerror = ws.onclose = null
      if (ws.readyState <= 1) ws.close()
    }
    ws = null
  }

  function fail(code) {
    error.value = code
    stopAudio()
    closeSocket()
    status.value = 'idle'
  }

  async function startAudio() {
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
    } catch (err) {
      throw new Error(err?.name === 'NotAllowedError' ? 'mic-denied' : 'mic-unavailable', { cause: err })
    }
    // 16 kHz si el navegador lo permite (menos datos); si no, su frecuencia nativa
    let ctx
    try {
      ctx = new AudioContext({ sampleRate: SAMPLE_RATE })
    } catch {
      ctx = new AudioContext()
    }
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }))
    await ctx.audioWorklet.addModule(url)
    URL.revokeObjectURL(url)
    const source = ctx.createMediaStreamSource(stream)
    const node = new AudioWorkletNode(ctx, 'pcm-chunker')
    source.connect(node)
    audio = { ctx, stream, node, source }
    return ctx.sampleRate
  }

  async function start({ from, to }) {
    if (status.value !== 'idle') await stop()
    error.value = ''
    status.value = 'connecting'

    // 1. Clave temporal
    let apiKey
    try {
      const res = await fetch('/api/soniox/key', { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.api_key) return fail(data.error === 'missing-key' ? 'missing-key' : 'soniox')
      apiKey = data.api_key
    } catch {
      return fail('network')
    }

    // 2. Micrófono (antes de abrir el socket: así el permiso no corre contra el tiempo de Soniox)
    let sampleRate
    try {
      sampleRate = await startAudio()
    } catch (err) {
      return fail(err.message)
    }

    // 3. Sesión nueva en el historial
    current = { id: Date.now(), from, to, final: [], partial: [] }
    raw.value = [...raw.value, current]

    // 4. WebSocket de Soniox (la clave va en los subprotocolos, no en el mensaje de inicio)
    ws = new WebSocket(WS_URL, ['soniox-api-key', apiKey])
    ws.binaryType = 'arraybuffer'
    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          model: MODEL,
          audio_format: 'pcm_s16le',
          sample_rate: sampleRate,
          num_channels: 1,
          language_hints: [from],
          language_hints_strict: true,
          enable_endpoint_detection: true,
          max_endpoint_delay_ms: 1000,
          translation: { type: 'one_way', target_language: to },
        }),
      )
      audio.node.port.onmessage = (e) => {
        if (ws?.readyState === WebSocket.OPEN) ws.send(e.data)
      }
      status.value = 'listening'
    }
    ws.onmessage = (e) => {
      let msg
      try {
        msg = JSON.parse(e.data)
      } catch {
        return
      }
      if (msg.error_code) {
        console.error('[interpreter] Soniox:', msg.error_code, msg.error_type, msg.error_message)
        return fail('soniox')
      }
      if (msg.tokens?.length || current.partial.length) {
        // Los finales llegan una sola vez (se acumulan); los provisionales se reemplazan
        const final = msg.tokens?.filter((t) => t.is_final) ?? []
        current.final.push(...final)
        current.partial = msg.tokens?.filter((t) => !t.is_final) ?? []
        triggerRef(raw)
      }
      if (msg.finished) {
        closeSocket()
        status.value = 'idle'
      }
    }
    ws.onerror = () => fail('network')
    ws.onclose = () => {
      if (status.value !== 'idle') {
        stopAudio()
        status.value = 'idle'
      }
    }
  }

  /** Detiene el micrófono y espera a que Soniox entregue lo último (máx. 3 s) */
  async function stop() {
    stopAudio()
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      closeSocket()
      status.value = 'idle'
      return
    }
    status.value = 'stopping'
    ws.send('') // trama de texto vacía = fin del audio
    await new Promise((resolve) => {
      finishTimer = setTimeout(() => {
        closeSocket()
        status.value = 'idle'
        resolve()
      }, 3000)
      const done = ws.onmessage
      ws.onmessage = (e) => {
        done(e)
        if (status.value === 'idle') {
          clearTimeout(finishTimer)
          resolve()
        }
      }
    })
  }

  function clear() {
    raw.value = status.value === 'idle' ? [] : raw.value.filter((s) => s === current)
  }

  onUnmounted(() => {
    stopAudio()
    closeSocket()
  })

  return { sessions, status, error, start, stop, clear }
}
