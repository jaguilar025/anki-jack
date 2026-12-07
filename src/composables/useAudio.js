import { ref, computed, onMounted, onUnmounted, getCurrentInstance } from 'vue'
import axios from 'axios'
import { useSpeech } from '@/composables/useSpeech'
import { getCachedAudio, putCachedAudio } from '@/lib/audioCache'

// Voz y estilo de OpenAI TTS (deben existir en server/routes/openai-tts.js).
// Forman parte de la clave del caché: si cambian, se generan audios nuevos.
const OPENAI_TTS_VOICE = 'marin'
const OPENAI_TTS_STYLE = 'pirate-v1'

// Estado compartido a nivel de módulo (igual que en el original)
const voiceVoxStatus = ref(false)
const elevanLabsStatus = ref(false)

// Audios sonando ahora mismo (de cualquier instancia de useAudio)
const playing = new Set()

/**
 * Espera a que terminen los audios que están sonando (p. ej. el "¡Correcto!" antes de leer
 * la siguiente tarjeta). `maxMs` evita esperar para siempre si un audio se queda colgado.
 */
export function waitForVoice(maxMs = 5000) {
  if (!playing.size) return Promise.resolve()
  const all = [...playing].map(
    (a) => new Promise((resolve) => {
      a.addEventListener('ended', resolve, { once: true })
      a.addEventListener('pause', resolve, { once: true })
      a.addEventListener('error', resolve, { once: true })
    }),
  )
  return Promise.race([Promise.all(all), new Promise((r) => setTimeout(r, maxMs))])
}

// Decodifica base64 a Uint8Array (sustituye a Buffer.from(..., 'base64'))
function base64ToBytes(b64) {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

/**
 * @param {{ onAudio?: (audio: HTMLAudioElement) => void | Promise<void>, cache?: boolean }} [options]
 *   onAudio: se llama con cada audio (VoiceVox/ElevenLabs/OpenAI) justo antes de reproducirlo,
 *   p. ej. para conectar el lip-sync del avatar. No aplica a la voz del navegador.
 *   cache: guardar en el navegador los audios de OpenAI TTS para no regenerarlos (por defecto sí).
 *   Desactívalo con frases que casi nunca se repiten, como las de una conversación.
 */
export function useAudio({ onAudio, cache = true } = {}) {
  const isVoiceVoxSpeaking = ref(false)
  let currentAudio = null
  const audioUrls = new Set()

  const { speak, isLocalSpeaking } = useSpeech()

  const stopAllAudio = () => {
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
      currentAudio = null
    }

    // Limpiar URLs de objetos creados
    audioUrls.forEach((url) => {
      URL.revokeObjectURL(url)
    })
    audioUrls.clear()

    isVoiceVoxSpeaking.value = false
    // También la voz del navegador (respaldo), si está hablando
    if (typeof window !== 'undefined' && window.speechSynthesis?.speaking) window.speechSynthesis.cancel()
  }

  if (getCurrentInstance()) {
    onMounted(() => {
      veryfyElevenLabsStatus()
    })
    // Limpieza al desmontar el componente
    onUnmounted(() => {
      stopAllAudio()
    })
  }

  const isSpeaking = computed(() => isVoiceVoxSpeaking.value || isLocalSpeaking.value)

  const veryfyVoiceVoxStatus = async () => {
    try {
      const { data: version } = await axios.get('/api/version')
      if (version === 'latest') voiceVoxStatus.value = true
    } catch (e) {
      console.error(e)
      voiceVoxStatus.value = false
    }
  }

  const veryfyElevenLabsStatus = async () => {
    try {
      const { data } = await axios.get('/api/tts_version')
      console.log('status:', data.ok)
      if (data.ok) elevanLabsStatus.value = true
    } catch (e) {
      console.error(e)
      elevanLabsStatus.value = false
    }
  }

  // Crea y reproduce un Audio a partir de bytes, con manejo de estado y limpieza
  const playBytes = async (byteArray, mime, errorMsg) => {
    const audioBlob = new Blob([byteArray], { type: mime })
    const audioUrl = URL.createObjectURL(audioBlob)
    audioUrls.add(audioUrl)

    const audio = new Audio(audioUrl)
    audio.volume = 1
    currentAudio = audio

    audio.onplay = () => { isVoiceVoxSpeaking.value = true }
    playing.add(audio)
    audio.addEventListener('pause', () => playing.delete(audio))

    const cleanup = () => {
      playing.delete(audio)
      isVoiceVoxSpeaking.value = false
      URL.revokeObjectURL(audioUrl)
      audioUrls.delete(audioUrl)
      if (currentAudio === audio) currentAudio = null
    }
    audio.onended = cleanup
    audio.onerror = () => {
      cleanup()
      console.error(errorMsg)
    }

    await onAudio?.(audio)
    await audio.play()
    return audio
  }

  const playVoiceVoxAudio = async (text, speaker) => {
    // Detener cualquier audio previo
    stopAllAudio()

    try {
      const responseAudio = await axios.post('/api/audio', { text, speaker })
      // Base64
      const base64Audio = responseAudio?.data?.response
      return await playBytes(base64ToBytes(base64Audio), 'audio/x-wav', 'Error playing audio')
    } catch (error) {
      console.error('Error in playVoiceVoxAudio:', error)
      throw error
    }
  }

  const _playElevenLabsAudio = async (text, speaker) => {
    // Detener cualquier audio previo
    stopAllAudio()
    console.log('{text, speaker}', { text, speaker })

    try {
      const responseAudio = await axios.post('/api/tts', {
        text,
        voice: speaker, // opcional, si no se pasa se usa la voz por defecto en el backend
      }, {
        responseType: 'arraybuffer', // importante para recibir audio binario
      })
      console.log('responseAudio', responseAudio)

      const data = responseAudio?.data
      if (!data) throw new Error('No audio received from ElevenLabs')

      // Igual que el original: se interpreta el contenido como base64 (texto)
      const base64Audio = typeof data === 'string' ? data : new TextDecoder().decode(data)
      return await playBytes(base64ToBytes(base64Audio), 'audio/mpeg', 'Error playing ElevenLabs audio')
    } catch (error) {
      console.error('Error in playElevenLabsAudio:', error)
      throw error
    }
  }

  // Respaldo con voz japonesa generada en el servidor (OpenAI TTS).
  // Con `cache`, primero busca el audio en el caché del navegador; si no está, lo genera y lo guarda.
  const playOpenAIAudio = async (text) => {
    stopAllAudio()
    const key = { provider: 'openai', voice: OPENAI_TTS_VOICE, style: OPENAI_TTS_STYLE, text }

    let data = cache ? await getCachedAudio(key) : null
    if (!data) {
      const response = await axios.post(
        '/api/openai-tts',
        { text, voice: OPENAI_TTS_VOICE, style: OPENAI_TTS_STYLE },
        { responseType: 'arraybuffer' },
      )
      data = response.data
      if (cache) await putCachedAudio(key, data)
    }
    return await playBytes(new Uint8Array(data), 'audio/mpeg', 'Error playing OpenAI audio')
  }

  // Orden: VoiceVox → OpenAI TTS → voz del navegador.
  // Resuelve cuando el audio empieza; devuelve el <audio> (o null si usó la voz del navegador).
  const playAudio = async (text, speaker) => {
    if (voiceVoxStatus.value || elevanLabsStatus.value) {
      try {
        return await playVoiceVoxAudio(text, speaker)
        // return await _playElevenLabsAudio(text, speaker)
      } catch (e) {
        console.error('Error in playAudio (VoiceVox):', e)
      }
    }
    try {
      return await playOpenAIAudio(text)
    } catch (e) {
      console.error('Error in playAudio (OpenAI TTS):', e)
      speak(text)
      return null
    }
  }

  /**
   * Como playAudio, pero resuelve cuando el audio termina o se detiene (stopAllAudio).
   * Sirve para reproducir varias palabras seguidas. `maxMs` evita quedarse colgado.
   */
  const playAudioAndWait = async (text, speaker, maxMs = 15000) => {
    const audio = await playAudio(text, speaker)
    const timeout = new Promise((r) => setTimeout(r, maxMs))
    if (audio) {
      if (audio.ended || audio.paused) return
      const done = new Promise((resolve) => {
        for (const ev of ['ended', 'pause', 'error']) audio.addEventListener(ev, resolve, { once: true })
      })
      return Promise.race([done, timeout])
    }
    // Voz del navegador: esperar a que empiece y termine de hablar
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
    if (!synth) return
    const finished = new Promise((resolve) => {
      const started = Date.now()
      const check = () => {
        // Antes de empezar, speaking puede seguir en false un momento
        if (!synth.speaking && !synth.pending && Date.now() - started > 300) return resolve()
        setTimeout(check, 100)
      }
      check()
    })
    return Promise.race([finished, timeout])
  }

  return { playAudio, playAudioAndWait, stopAllAudio, voiceVoxStatus, elevanLabsStatus, isSpeaking, veryfyVoiceVoxStatus, veryfyElevenLabsStatus }
}
