import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

/**
 * Ajustes del modo de práctica de vocabulario, recordados entre visitas.
 *  - show: qué se muestra en la tarjeta (audio, kanji, furigana, english = traducción)
 *  - answer: 'english' (traducción) | 'japanese' (qué escribe o elige el usuario)
 *  - input: 'choice' (opción múltiple, por defecto en móvil) | 'type' (escribir)
 *  - timer: segundos por tarjeta; 0 = sin tiempo (por defecto)
 *  - round: tarjetas por ronda; 0 = la lista entera (por defecto 10, una sesión corta)
 *  - lastCategory: última lista elegida (para "Continuar")
 */
export const TIMER_PRESETS = [15, 30, 45, 0]
export const ROUND_PRESETS = [10, 20, 0]

/**
 * Lo que se muestra que delata la respuesta: con la traducción como respuesta, enseñar la
 * traducción; con el japonés, enseñar el kanji o la lectura.
 */
export const CONFLICTS = {
  english: ['english'],
  japanese: ['kanji', 'furigana'],
}

export const usePracticeStore = defineStore('practice', () => {
  const show = useLocalStorage(
    'practice-show',
    { audio: true, kanji: true, furigana: true, english: false },
    { mergeDefaults: true },
  )
  const answer = useLocalStorage('practice-answer', 'english')
  const input = useLocalStorage('practice-input', 'choice')
  // Sin límite por defecto; quien ya eligió un tiempo lo conserva (valor guardado)
  const timer = useLocalStorage('practice-timer', 0)
  const round = useLocalStorage('practice-round', 10)
  // Misma clave que antes para no perder la preferencia
  const autoAudio = useLocalStorage('anki-jack-auto-audio', false)
  const lastCategory = useLocalStorage('practice-last-category', '')

  const selectedShow = computed(() => Object.keys(show.value).filter((k) => show.value[k]))

  function toggleShow(key) {
    if (CONFLICTS[answer.value]?.includes(key) && !show.value[key]) return
    show.value = { ...show.value, [key]: !show.value[key] }
  }

  /**
   * Cambia el idioma de respuesta y apaga lo que lo delataría en la tarjeta. Si no queda
   * nada que ver, enciende la alternativa natural (traducción → japonés, o al revés).
   */
  function setAnswer(value) {
    answer.value = value
    const next = { ...show.value }
    for (const k of CONFLICTS[value] ?? []) next[k] = false
    if (!Object.values(next).some(Boolean)) {
      if (value === 'japanese') next.english = true
      else Object.assign(next, { kanji: true, furigana: true })
    }
    show.value = next
  }

  const timerValue = () => (TIMER_PRESETS.includes(Number(timer.value)) ? Number(timer.value) : 0)
  const roundValue = () => (ROUND_PRESETS.includes(Number(round.value)) ? Number(round.value) : 10)

  /** Ruta de /study para una lista con los ajustes actuales */
  function studyRoute(category) {
    return {
      path: '/study',
      query: {
        category,
        show: selectedShow.value.join(','),
        answer: answer.value,
        input: input.value,
        time: String(timerValue()),
        round: String(roundValue()),
        ...(show.value.audio && autoAudio.value ? { autoplay: '1' } : {}),
      },
    }
  }

  /** Ruta de /study que repasa solo la pila de palabras falladas de la lista */
  function reviewRoute(category) {
    const r = studyRoute(category)
    return { ...r, query: { ...r.query, review: '1' } }
  }

  return {
    show,
    answer,
    input,
    timer,
    round,
    autoAudio,
    lastCategory,
    selectedShow,
    toggleShow,
    setAnswer,
    studyRoute,
    reviewRoute,
  }
})
