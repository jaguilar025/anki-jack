import { Hono } from 'hono'
import { furiganaFor, wordsFor } from '../lib/furigana.js'

/**
 * Lens: texto de una foto con furigana.
 * POST /api/lens/furigana { image: base64 (JPEG/PNG, sin el prefijo data:) }
 * → { width, height, text, lines: [{ text, vertical, chars: [{ c, box: [x, y, w, h] | null }],
 *       ruby: [{ start, end, reading }], words: [{ start, end, text, reading, base, pos, punct }] }] }
 * OCR: Google Cloud Vision (DOCUMENT_TEXT_DETECTION) → posición de cada carácter.
 * Lecturas: kuromoji (server/lib/furigana.js). Coordenadas en píxeles de la imagen enviada.
 */
const VISION_URL = 'https://vision.googleapis.com/v1/images:annotate'
const LINE_BREAKS = new Set(['EOL_SURE_SPACE', 'LINE_BREAK'])
const SPACE_BREAKS = new Set(['SPACE', 'SURE_SPACE'])

/** Rectángulo [x, y, w, h] que contiene los vértices (Vision omite las coordenadas en 0) */
function toBox(vertices = []) {
  const xs = vertices.map((v) => v.x ?? 0)
  const ys = vertices.map((v) => v.y ?? 0)
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]
}

/** Agrupa los símbolos de Vision en líneas con la caja de cada carácter */
function extractLines(page) {
  const lines = []
  for (const block of page.blocks ?? []) {
    for (const paragraph of block.paragraphs ?? []) {
      let chars = []
      const flush = () => {
        if (chars.some((ch) => ch.box)) lines.push(chars)
        chars = []
      }
      for (const word of paragraph.words ?? []) {
        for (const symbol of word.symbols ?? []) {
          chars.push({ c: symbol.text, box: toBox(symbol.boundingBox?.vertices) })
          const brk = symbol.property?.detectedBreak?.type
          if (SPACE_BREAKS.has(brk)) chars.push({ c: ' ', box: null })
          if (LINE_BREAKS.has(brk)) flush()
        }
      }
      flush()
    }
  }
  return lines.map((chars) => {
    const boxed = chars.filter((ch) => ch.box)
    const first = boxed[0].box
    const last = boxed.at(-1).box
    // Vertical si la línea avanza más hacia abajo que hacia la derecha
    const dx = Math.abs(last[0] + last[2] / 2 - (first[0] + first[2] / 2))
    const dy = Math.abs(last[1] + last[3] / 2 - (first[1] + first[3] / 2))
    return { text: chars.map((ch) => ch.c).join(''), vertical: boxed.length > 1 && dy > dx, chars }
  })
}

const app = new Hono()

app.post('/furigana', async (c) => {
  const key = process.env.GOOGLE_VISION_API_KEY
  if (!key) return c.json({ error: 'missing-key' }, 500)

  const { image } = await c.req.json()
  if (typeof image !== 'string' || !image) return c.json({ error: 'missing-image' }, 400)

  try {
    const res = await fetch(`${VISION_URL}?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            image: { content: image },
            features: [{ type: 'DOCUMENT_TEXT_DETECTION' }],
            imageContext: { languageHints: ['ja'] },
          },
        ],
      }),
    })
    const data = await res.json()
    const visionError = data.error ?? data.responses?.[0]?.error
    if (!res.ok || visionError) {
      console.error('Error de Google Vision:', res.status, visionError?.message)
      return c.json({ error: 'vision', status: res.status, message: visionError?.message }, 502)
    }

    const annotation = data.responses?.[0]?.fullTextAnnotation
    const page = annotation?.pages?.[0]
    if (!page) return c.json({ width: 0, height: 0, text: '', lines: [] })

    const lines = extractLines(page)
    for (const line of lines) {
      line.ruby = await furiganaFor(line.text)
      line.words = await wordsFor(line.text)
    }
    return c.json({ width: page.width, height: page.height, text: annotation.text ?? '', lines })
  } catch (error) {
    console.error('Error en lens/furigana:', error)
    return c.json({ error: 'server' }, 500)
  }
})

/**
 * Furigana de un texto (sin imagen): POST /api/lens/reading { text } → { ruby: [{ start, end, reading }] }
 * Lo usa "Escribir texto" para poner la lectura sobre los kanji del texto reconocido.
 */
app.post('/reading', async (c) => {
  try {
    const { text } = await c.req.json()
    const source = typeof text === 'string' ? text.trim().slice(0, 200) : ''
    if (!source) return c.json({ error: 'missing-text' }, 400)
    return c.json({ ruby: await furiganaFor(source) })
  } catch (error) {
    console.error('Error en lens/reading:', error)
    return c.json({ error: 'server' }, 500)
  }
})

export default app
