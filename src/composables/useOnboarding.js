// Primer uso: elegir compañera en la portada y el tour de la pantalla de inicio.
// Ambos se guardan en localStorage para no repetirse.
//  - companionChosen: ya eligió compañera → "/" salta directo a /main (ver router)
//  - tourDone: ya vio (o saltó) el tour de /main
import { useLocalStorage } from '@vueuse/core'

export const COMPANION_KEY = 'onboarding-companion-chosen'
export const TOUR_KEY = 'onboarding-home-tour-done'
/** Query de "/" para volver a la portada aunque ya se haya elegido compañera */
export const CHANGE_COMPANION_QUERY = 'change'

/** Lectura directa (sin reactividad), para el guard del router */
export function hasChosenCompanion() {
  try {
    return localStorage.getItem(COMPANION_KEY) === 'true'
  } catch {
    return false
  }
}

export function useOnboarding() {
  const companionChosen = useLocalStorage(COMPANION_KEY, false)
  const tourDone = useLocalStorage(TOUR_KEY, false)

  return {
    companionChosen,
    tourDone,
    markCompanionChosen: () => (companionChosen.value = true),
    markTourDone: () => (tourDone.value = true),
  }
}
