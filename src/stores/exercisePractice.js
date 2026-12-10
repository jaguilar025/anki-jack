import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import { TIMER_PRESETS } from '@/stores/practice'

/**
 * Ajustes de los ejercicios de gramática (aparte de los de vocabulario), recordados entre visitas.
 *  - input: 'choice' (elegir entre las opciones del ejercicio) | 'type' (escribir la respuesta)
 *  - timer: segundos por tarjeta; 0 = sin tiempo
 *  - lastSet: último set elegido
 * En los ejercicios la ronda es siempre el set entero y la oración siempre se ve.
 */
export const useExercisePracticeStore = defineStore('exercisePractice', () => {
  const input = useLocalStorage('exercise-input', 'choice')
  const timer = useLocalStorage('exercise-timer', 0)
  const lastSet = useLocalStorage('exercise-last-set', '')

  const timerValue = () => (TIMER_PRESETS.includes(Number(timer.value)) ? Number(timer.value) : 0)

  /** Ruta de la sesión de un set con los ajustes actuales */
  function studyRoute(set) {
    return {
      path: '/words/exercises/study',
      query: { set, input: input.value === 'type' ? 'type' : 'choice', time: String(timerValue()) },
    }
  }

  return { input, timer, lastSet, studyRoute }
})
