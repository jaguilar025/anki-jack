// Ejercicios de gramática (completar el hueco). Cada archivo exercices_<n>.json de esta carpeta
// es un "set" y se carga solo (no hace falta registrarlo aquí).
// Forma del archivo: { titulo?: string, ejercicios: [{ id, oracion, opciones, correcta, explicacion }] }
//  - oracion: la oración o el diálogo, con [___] donde va la respuesta (\n separa las líneas del diálogo)
//  - opciones: las respuestas a elegir (normalmente 2); correcta: la buena (debe estar en opciones)

const files = import.meta.glob('./*.json', { eager: true, import: 'default' })

export const BLANK = '[___]'

function toSet(path, content) {
  const id = path.match(/\.\/(.+)\.json$/)[1]
  const number = Number(id.match(/(\d+)$/)?.[1] ?? NaN)
  const items = (content?.ejercicios ?? []).filter(
    (e) => e?.oracion && Array.isArray(e.opciones) && e.opciones.includes(e.correcta),
  )
  return { id, number: Number.isFinite(number) ? number : null, title: content?.titulo ?? '', items }
}

/** Sets de ejercicios ordenados por número: [{ id, number, title, items }] */
export const exerciseSets = Object.entries(files)
  .map(([path, content]) => toSet(path, content))
  .filter((s) => s.items.length > 0)
  .sort((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity) || a.id.localeCompare(b.id))

export const exerciseSetById = Object.fromEntries(exerciseSets.map((s) => [s.id, s]))

/** Divide la oración en trozos de texto y el hueco: [{ text } | { blank: true }] */
export function splitBlank(sentence) {
  const parts = sentence.split(BLANK)
  const out = []
  parts.forEach((text, i) => {
    if (text) out.push({ text })
    if (i < parts.length - 1) out.push({ blank: true })
  })
  return out
}

/** La oración con el hueco relleno (o con una pausa si no se da respuesta, para el audio) */
export const fillBlank = (sentence, answer = '、') => sentence.split(BLANK).join(answer)
