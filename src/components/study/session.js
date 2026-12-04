// Sesión de estudio a medias, guardada por lista en localStorage para poder reanudarla.
// Forma: { v, deckSize, order: number[], index, correct, results: boolean[], reviewRound, savedAt }
//  - order: índices del mazo completo en el orden barajado de la ronda
//  - results: acierto (true) o fallo (false) de cada tarjeta ya respondida, en orden
// Se guarda solo entre tarjetas (al empezar una ronda y al pasar de tarjeta), así nunca
// queda un acierto contado de una tarjeta que se vuelve a mostrar.

const VERSION = 1
const PREFIX = 'study-session:'
// Una sesión olvidada durante más de dos semanas ya no se ofrece
const MAX_AGE_MS = 14 * 86_400_000

const keyFor = (category) => `${PREFIX}${category}`

/** Sesión guardada y válida para un mazo de `deckSize` palabras, o null */
export function loadSession(category, deckSize) {
  if (!category) return null
  try {
    const raw = localStorage.getItem(keyFor(category))
    if (!raw) return null
    const s = JSON.parse(raw)
    const valid =
      s?.v === VERSION &&
      s.deckSize === deckSize &&
      Array.isArray(s.order) &&
      s.order.length > 0 &&
      s.order.every((i) => Number.isInteger(i) && i >= 0 && i < deckSize) &&
      Number.isInteger(s.index) &&
      s.index >= 0 &&
      s.index < s.order.length &&
      Array.isArray(s.results) &&
      s.results.length === s.index &&
      Date.now() - (s.savedAt ?? 0) < MAX_AGE_MS
    if (!valid) {
      clearSession(category)
      return null
    }
    return s
  } catch {
    return null
  }
}

/** Guarda el punto actual de la sesión */
export function saveSession(category, { deckSize, order, index, results, reviewRound }) {
  if (!category) return
  const correct = results.filter(Boolean).length
  try {
    localStorage.setItem(
      keyFor(category),
      JSON.stringify({ v: VERSION, deckSize, order, index, correct, results, reviewRound, savedAt: Date.now() }),
    )
  } catch {
    // Sin espacio o sin localStorage: la sesión simplemente no se podrá reanudar
  }
}

export function clearSession(category) {
  try {
    localStorage.removeItem(keyFor(category))
  } catch {
    // nada que limpiar
  }
}

/** Resumen de una sesión a medias con progreso real ({ index, total, correct }), o null */
export function peekSession(category, deckSize) {
  const s = loadSession(category, deckSize)
  return s && s.index > 0 ? { index: s.index, total: s.order.length, correct: s.correct } : null
}
