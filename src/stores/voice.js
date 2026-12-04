import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import voices from '@/data/voices.json'

/**
 * Voz/personaje VOICEVOX seleccionado en la landing (InfiniteMenu).
 * Reemplaza el uso directo de localStorage 'voiceID' en anki-jack.
 * Nota: en Next, conversation/page.tsx comparaba string === number y nunca encontraba
 * el personaje; aquí voiceID siempre es number.
 */
export const DEFAULT_VOICE_ID = 3

export const useVoiceStore = defineStore('voice', () => {
  // Por defecto, ずんだもん (estilo 3)
  const voiceID = useLocalStorage('voiceID', DEFAULT_VOICE_ID, {
    serializer: { read: (v) => Number(v) || DEFAULT_VOICE_ID, write: (v) => String(v) },
  })

  const character = computed(() => voices.find((v) => v.id_style_default === voiceID.value) ?? null)

  function setVoice(id) {
    voiceID.value = Number(id) || DEFAULT_VOICE_ID
  }

  return { voices, voiceID, character, setVoice }
})
