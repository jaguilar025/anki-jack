import { ref } from 'vue'
import { prepareImage } from '@/lib/prepareImage'

/**
 * Escaneo de una foto con texto japonés (POST /api/lens/furigana): prepara la imagen, la envía
 * y deja el resultado (líneas con posición de cada carácter, furigana y palabras).
 * Compartido por las herramientas de Lens.
 */
export function useLensScan() {
  const imageUrl = ref('')
  const data = ref(null)
  const status = ref('idle') // idle | processing | ready | error
  /** Clave i18n del error (se traduce en la plantilla) y detalle técnico opcional */
  const errorKey = ref('')
  const errorDetail = ref('')

  /** @returns {Promise<boolean>} true si se leyó texto */
  async function scan(file) {
    status.value = 'processing'
    data.value = null
    errorKey.value = ''
    errorDetail.value = ''
    try {
      const image = await prepareImage(file)
      imageUrl.value = image.dataUrl
      const res = await fetch('/api/lens/furigana', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: image.base64 }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        errorKey.value =
          body.error === 'missing-key' ? 'lens.errors.config' : body.error === 'vision' ? 'lens.errors.vision' : 'lens.errors.generic'
        errorDetail.value = body.message ?? ''
        status.value = 'error'
        return false
      }
      if (!body.lines?.length) {
        errorKey.value = 'lens.errors.noText'
        status.value = 'error'
        return false
      }
      data.value = body
      status.value = 'ready'
      return true
    } catch (err) {
      console.error('Error al escanear la foto:', err)
      errorKey.value = 'lens.errors.generic'
      errorDetail.value = err.message
      status.value = 'error'
      return false
    }
  }

  return { imageUrl, data, status, errorKey, errorDetail, scan }
}
