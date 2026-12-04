import { useDark, useToggle } from '@vueuse/core'

// Aplica/quita la clase .dark en <html>. Por defecto, oscuro (index.html lo aplica antes de
// pintar para que no parpadee). Al cambiar de tema cambia también el ambiente del avatar
// (oscuro → noche, claro → día; ver stores/avatarSettings).
const isDark = useDark({ initialValue: 'dark' })
const toggleDark = useToggle(isDark)

export function useTheme() {
  return { isDark, toggleDark }
}
