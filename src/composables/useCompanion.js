// La compañera tiene dos partes que se eligen por separado:
//  - cuerpo: el modelo 3D / Live2D (Ajustes del avatar) → su nombre
//  - voz (CV): el personaje de VOICEVOX elegido en la portada, con su retrato y personalidad
// Como en los gacha japoneses, la voz se muestra como un crédito "CV: …" del personaje.
import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useAvatarSettingsStore } from '@/stores/avatarSettings'
import { useVoiceStore } from '@/stores/voice'

/** Nombres que el usuario pone a cada cuerpo: { [avatarId]: nombre } */
const NAMES_KEY = 'companion-names'

export function useCompanion() {
  const settings = useAvatarSettingsStore()
  const voice = useVoiceStore()
  const names = useLocalStorage(NAMES_KEY, {})

  const body = computed(() => settings.selectedAvatar)
  /** Nombre de la compañera: el que le puso el usuario o el del modelo */
  const name = computed(() => names.value?.[body.value.id]?.trim() || body.value.nickname || body.value.name)
  const customName = computed(() => names.value?.[body.value.id] ?? '')

  function rename(value) {
    names.value = { ...names.value, [body.value.id]: String(value ?? '').slice(0, 24) }
  }

  /** Voz (CV): { title, description, image, word, id_style_default, … } */
  const cv = computed(() => voice.character)
  const cvName = computed(() => cv.value?.title ?? 'ずんだもん')

  return { body, name, customName, rename, cv, cvName }
}
