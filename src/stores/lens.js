import { shallowRef } from 'vue'
import { defineStore } from 'pinia'

/**
 * Foto elegida en la sección Lens (cámara o galería) para la herramienta que se abre después.
 * El selector de archivos se abre en la propia sección (el navegador solo permite abrirlo
 * directamente desde un toque del usuario) y la herramienta toma la foto de aquí.
 */
export const useLensStore = defineStore('lens', () => {
  const pendingFile = shallowRef(null)

  /** Devuelve la foto pendiente y la quita */
  function take() {
    const file = pendingFile.value
    pendingFile.value = null
    return file
  }

  return { pendingFile, take }
})
