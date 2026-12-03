// Furigana con kuromoji (separador de palabras japonés, sin IA ni costo): divide el texto en
// palabras, obtiene su lectura en contexto (今日 → きょう) y la reparte sobre los kanji, dejando
// fuera el okurigana (食べる → 食[た]べる).
import { createRequire } from 'node:module'
import path from 'node:path'
import kuromoji from 'kuromoji'

const require = createRequire(import.meta.url)
const DIC_PATH = path.join(path.dirname(require.resolve('kuromoji/package.json')), 'dict')

let tokenizerPromise = null
/** El diccionario (~18 MB) se carga una sola vez, en la primera petición */
export function getTokenizer() {
  tokenizerPromise ??= new Promise((resolve, reject) => {
    kuromoji.builder({ dicPath: DIC_PATH }).build((err, tokenizer) => (err ? reject(err) : resolve(tokenizer)))
  })
  return tokenizerPromise
}

const KANJI = /[㐀-䶿一-鿿豈-﫿々〆ヵヶ]/u
const isKana = (ch) => /[ぁ-ゖァ-ヺー]/u.test(ch)
/** カタカナ → ひらがな */
const toHiragana = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

/**
 * Reparte la lectura de una palabra sobre sus grupos de kanji.
 * @returns {Array<{ start: number, end: number, reading: string }>} posiciones relativas a la palabra
 */
export function alignReading(surface, reading) {
  if (!KANJI.test(surface) || !reading) return []
  const kana = toHiragana(reading)
  // Partes: grupos de kanji (llevan furigana) y kana (deben coincidir con la lectura)
  const parts = [...surface.matchAll(/([㐀-䶿一-鿿豈-﫿々〆ヵヶ]+)|([^㐀-䶿一-鿿豈-﫿々〆ヵヶ]+)/gu)].map((m) => ({
    text: m[0],
    kanji: Boolean(m[1]),
    index: m.index,
  }))
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = parts.map((p) => (p.kanji ? '(.+?)' : escape(toHiragana(p.text)))).join('')
  const match = kana.match(new RegExp(`^${pattern}$`, 'u'))

  if (match) {
    let group = 1
    return parts
      .filter((p) => p.kanji)
      .map((p) => ({ start: p.index, end: p.index + p.text.length, reading: match[group++] }))
  }
  // No encaja (lectura irregular): toda la lectura sobre el tramo desde el primer al último kanji,
  // quitando el kana que coincida al inicio y al final
  let start = 0
  let end = surface.length
  let r = kana
  while (start < end && isKana(surface[start]) && toHiragana(surface[start]) === r[0]) {
    start++
    r = r.slice(1)
  }
  while (end > start && isKana(surface[end - 1]) && toHiragana(surface[end - 1]) === r.at(-1)) {
    end--
    r = r.slice(0, -1)
  }
  return r ? [{ start, end, reading: r }] : []
}

// Lecturas que el diccionario separa mal (los números se leen por separado: 一人 → いち・にん)
const OVERRIDES = { 一人: 'ひとり', 二人: 'ふたり', 一つ: 'ひとつ', 二つ: 'ふたつ' }

/**
 * Furigana de un texto (una línea).
 * @returns {Promise<Array<{ start: number, end: number, reading: string }>>} posiciones en el texto
 */
export async function furiganaFor(text) {
  const tokenizer = await getTokenizer()
  const out = []
  // Primero las excepciones; luego kuromoji para lo que no las toque
  const taken = new Set()
  for (const [word, reading] of Object.entries(OVERRIDES)) {
    for (let i = text.indexOf(word); i !== -1; i = text.indexOf(word, i + word.length)) {
      for (const seg of alignReading(word, reading)) out.push({ start: i + seg.start, end: i + seg.end, reading: seg.reading })
      for (let k = i; k < i + word.length; k++) taken.add(k)
    }
  }
  for (const token of tokenizer.tokenize(text)) {
    const base = token.word_position - 1 // kuromoji cuenta desde 1
    for (const seg of alignReading(token.surface_form, token.reading)) {
      const start = base + seg.start
      if (taken.has(start)) continue
      out.push({ start, end: base + seg.end, reading: seg.reading })
    }
  }
  return out.sort((a, b) => a.start - b.start)
}

// Piezas que kuromoji separa pero que forman parte de la palabra anterior (行き+ます, 食べ+て+いる,
// 田中+さん): auxiliares, て/で, verbos auxiliares y sufijos
function attachesToPrevious(token) {
  const { pos, pos_detail_1: detail, surface_form: surface } = token
  if (pos === '助動詞') return true
  if (pos === '助詞' && detail === '接続助詞' && (surface === 'て' || surface === 'で')) return true
  if ((pos === '動詞' || pos === '形容詞') && (detail === '非自立' || detail === '接尾')) return true
  if (pos === '名詞' && detail === '接尾') return true
  return false
}

/**
 * Palabras de un texto (una línea), agrupando las piezas de kuromoji en palabras completas.
 * @returns {Promise<Array<{ start: number, end: number, text: string, reading: string,
 *   base: string, pos: string, punct: boolean }>>}
 *   reading: lectura en hiragana · base: forma de diccionario si es verbo o adjetivo (行きます → 行く),
 *   si no null
 *   punct: signo de puntuación o símbolo (no se ofrece para tocar)
 */
export async function wordsFor(text) {
  const tokenizer = await getTokenizer()
  const words = []
  for (const token of tokenizer.tokenize(text)) {
    const start = token.word_position - 1
    const end = start + token.surface_form.length
    const reading = toHiragana(token.reading ?? token.surface_form)
    const prev = words.at(-1)
    if (prev && !prev.punct && prev.end === start && attachesToPrevious(token)) {
      prev.end = end
      prev.text += token.surface_form
      prev.reading += reading
      continue
    }
    words.push({
      start,
      end,
      text: token.surface_form,
      reading,
      // Forma de diccionario solo en lo que se conjuga (行きます → 行く); en el resto no aporta
      base:
        (token.pos === '動詞' || token.pos === '形容詞') && token.basic_form !== '*' ? token.basic_form : null,
      pos: token.pos,
      punct: token.pos === '記号' || !token.surface_form.trim(),
    })
  }
  for (const w of words) if (OVERRIDES[w.text]) w.reading = OVERRIDES[w.text]
  return words
}
