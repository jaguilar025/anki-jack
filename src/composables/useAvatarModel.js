// Modelo del avatar elegido en Ajustes, listo para el visor:
//   { format: 'vrm', url } | { format: 'live2d', blob }
// Si el avatar es remoto y no está guardado, lo descarga (progreso en `download`).
import { computed, onBeforeUnmount, shallowRef, ref, watch } from 'vue'
import { useAvatarSettingsStore } from '@/stores/avatarSettings'

export function useAvatarModel() {
  const settings = useAvatarSettingsStore()
  const model = shallowRef(null)
  const error = ref('')
  let objectUrl = null

  const attempt = ref(0)

  watch(
    [() => settings.selectedAvatar, attempt],
    async ([avatar]) => {
      error.value = ''
      try {
        const data = await settings.loadAvatar(avatar)
        if (avatar !== settings.selectedAvatar) return // se eligió otro mientras descargaba
        if (objectUrl) URL.revokeObjectURL(objectUrl)
        objectUrl = null
        if (data.format === 'vrm' && data.blob) {
          objectUrl = URL.createObjectURL(data.blob)
          model.value = { format: 'vrm', url: objectUrl }
        } else {
          model.value = data
        }
      } catch (e) {
        console.error('[useAvatarModel] Error al cargar el avatar:', e)
        if (avatar === settings.selectedAvatar) error.value = e.message
      }
    },
    { immediate: true },
  )

  onBeforeUnmount(() => {
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  })

  /** Progreso de descarga 0..1 (-1 = tamaño desconocido) o null */
  const download = computed(() => settings.downloads[settings.selectedAvatar.id] ?? null)

  /** Vuelve a intentar la carga (tras un error de red, p. ej.) */
  function retry() {
    attempt.value++
  }

  return { model, error, download, settings, retry }
}
