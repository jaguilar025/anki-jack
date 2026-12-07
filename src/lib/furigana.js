/**
 * Furigana por kanji a partir de la forma con kanji y su lectura en kana.
 *
 *   alignFurigana('食べる', 'たべる') → [{ text: '食', rt: 'た' }, { text: 'べる' }]
 *
 * Las partes en kana de la palabra (okurigana, partículas) deben aparecer igual en la
 * lectura; lo que queda entre ellas es la lectura de cada bloque de kanji. Los compuestos
 * (漢字 / かんじ) llevan la lectura sobre el bloque entero, como es habitual en japonés.
 * Si no se puede alinear (números, paréntesis, datos irregulares), la lectura completa va
 * sobre la palabra entera, igual que antes.
 */

/** @typedef {{ text: string, rt?: string }} RubyPart */

const KANJI = /[\p{Script=Han}々〆ヶ]/u

// Katakana → hiragana (misma longitud, así los índices sirven para la cadena original)
const toHiragana = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const cache = new Map()

/** @returns {RubyPart[]} */
export function alignFurigana(text, reading) {
  text = text?.trim() ?? ''
  reading = reading?.trim() ?? ''
  if (!text) return []
  if (!reading || reading === text || !KANJI.test(text)) return [{ text }]

  const key = `${text}\u0000${reading}`
  if (cache.has(key)) return cache.get(key)

  // Bloques alternos de kanji y de no-kanji
  const runs = []
  for (const char of text) {
    const isKanji = KANJI.test(char)
    const last = runs.at(-1)
    if (last && last.isKanji === isKanji) last.text += char
    else runs.push({ text: char, isKanji })
  }

  const pattern = runs.map((r) => (r.isKanji ? '(.+?)' : escapeRegExp(toHiragana(r.text)))).join('')
  const match = new RegExp(`^${pattern}$`, 'du').exec(toHiragana(reading))

  let parts
  if (match) {
    let group = 1
    parts = runs.map((r) => {
      if (!r.isKanji) return { text: r.text }
      const [start, end] = match.indices[group++]
      return { text: r.text, rt: reading.slice(start, end) }
    })
  } else {
    parts = [{ text, rt: reading }]
  }

  cache.set(key, parts)
  return parts
}

/**
 * Texto con marcas "漢字[かんじ]" → partes de ruby.
 * @returns {RubyPart[]}
 */
export function parseRubyMarkup(markup) {
  const out = []
  const re = /([\p{Script=Han}々〆ヶ]+)\[([^\]]+)\]/gu
  let last = 0
  for (const m of markup.matchAll(re)) {
    if (m.index > last) out.push({ text: markup.slice(last, m.index) })
    out.push({ text: m[1], rt: m[2] })
    last = m.index + m[0].length
  }
  if (last < markup.length) out.push({ text: markup.slice(last) })
  return out
}
