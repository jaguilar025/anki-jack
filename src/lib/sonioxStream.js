// Conexión de streaming con Soniox, común al intérprete en vivo y al dictado del chat.
//
// Flujo: el servidor da una clave temporal (/api/soniox/key) → se abre el micrófono → el
// navegador abre el WebSocket de Soniox directamente (la clave va en los subprotocolos, nunca la
// clave real) → el micrófono se envía como PCM 16 bits mono (AudioWorklet) en trozos de ~100 ms.
//
//   const stream = await openSonioxStream(config, { onMessage, onError, onClose })
//     config: opciones de Soniox sin el audio (modelo, idioma, traducción, fin de frase…)
//     onMessage(msg): cada respuesta de Soniox (tokens)
//     onError(code): error a mitad de la sesión ('network' | 'soniox')
//     onClose(): la sesión terminó (por finish(), por error o porque se cerró la conexión)
//   await stream.finish()  // deja de enviar audio y espera lo último que entregue Soniox
//   stream.close()         // corta al momento, sin esperar
// Si no se puede empezar, lanza un Error con el código: 'missing-key' | 'soniox' | 'network' |
// 'mic-denied' | 'mic-unavailable'.

const WS_URL = 'wss://stt-rt.soniox.com/transcribe-websocket'
export const SONIOX_MODEL = 'stt-rt-v6'
const SAMPLE_RATE = 16000
/** Tokens de control de Soniox (fin de frase, finalización): no son texto */
export const CONTROL_TOKENS = new Set(['<end>', '<fin>'])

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

async function fetchKey() {
  let res, data
  try {
    res = await fetch('/api/soniox/key', { method: 'POST' })
    data = await res.json().catch(() => ({}))
  } catch (err) {
    throw new Error('network', { cause: err })
  }
  if (!res.ok || !data.api_key) throw new Error(data.error === 'missing-key' ? 'missing-key' : 'soniox')
  return data.api_key
}

async function openMic() {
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
  try {
    await ctx.audioWorklet.addModule(url)
  } finally {
    URL.revokeObjectURL(url)
  }
  const source = ctx.createMediaStreamSource(stream)
  const node = new AudioWorkletNode(ctx, 'pcm-chunker')
  source.connect(node)
  return {
    ctx,
    node,
    stop() {
      node.port.onmessage = null
      source.disconnect()
      node.disconnect()
      stream.getTracks().forEach((t) => t.stop())
      ctx.close().catch(() => {})
    },
  }
}

export async function openSonioxStream(config, { onMessage, onError, onClose } = {}) {
  // Clave antes que el micrófono: si falta la clave no se pide permiso para nada
  const apiKey = await fetchKey()
  const mic = await openMic()

  let ws = new WebSocket(WS_URL, ['soniox-api-key', apiKey])
  let micOn = true
  let closed = false
  let finishing = null // { resolve, timer }

  const stopMic = () => {
    if (!micOn) return
    micOn = false
    mic.stop()
  }

  function close() {
    if (closed) return
    closed = true
    stopMic()
    if (finishing) {
      clearTimeout(finishing.timer)
      finishing.resolve()
      finishing = null
    }
    if (ws) {
      ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null
      if (ws.readyState <= 1) ws.close()
      ws = null
    }
    onClose?.()
  }

  // Espera a que la conexión abra (o falle) antes de dar la sesión por iniciada
  await new Promise((resolve, reject) => {
    ws.onopen = () => {
      ws.send(JSON.stringify({ model: SONIOX_MODEL, audio_format: 'pcm_s16le', sample_rate: mic.ctx.sampleRate, num_channels: 1, ...config }))
      mic.node.port.onmessage = (e) => {
        if (ws?.readyState === WebSocket.OPEN) ws.send(e.data)
      }
      resolve()
    }
    ws.onerror = () => {
      closed = true
      stopMic()
      reject(new Error('network'))
    }
  })

  ws.onmessage = (e) => {
    let msg
    try {
      msg = JSON.parse(e.data)
    } catch {
      return
    }
    if (msg.error_code) {
      console.error('[soniox]', msg.error_code, msg.error_type, msg.error_message)
      onError?.('soniox')
      return close()
    }
    onMessage?.(msg)
    if (msg.finished) close()
  }
  ws.onerror = () => {
    onError?.('network')
    close()
  }
  ws.onclose = () => close()

  return {
    /** Deja de enviar audio y espera lo último de Soniox (máx. `timeout` ms) */
    finish(timeout = 3000) {
      stopMic()
      if (closed || !ws || ws.readyState !== WebSocket.OPEN) {
        close()
        return Promise.resolve()
      }
      return new Promise((resolve) => {
        finishing = { resolve, timer: setTimeout(close, timeout) }
        ws.send('') // trama de texto vacía = fin del audio
      })
    },
    close,
  }
}
