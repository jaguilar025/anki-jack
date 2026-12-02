import { ref } from 'vue'

/**
 * Copiar texto al portapapeles, con confirmación temporal (`copied` = true durante `ms`).
 * Si la API moderna no está disponible (p. ej. http:// en el celular) usa el método clásico.
 */
export function useCopy(ms = 1500) {
  const copied = ref(false)
  let timer = null

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const el = Object.assign(document.createElement('textarea'), { value: text, readOnly: true })
      el.style.cssText = 'position:fixed;opacity:0'
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      el.remove()
    }
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), ms)
  }

  return { copied, copy }
}
