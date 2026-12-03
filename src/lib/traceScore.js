// Evaluación del calcado: compara los trazos con la silueta del kanji modelo, sin reconocedor.
//  - cobertura: qué parte del modelo quedó cubierta por tus trazos (con el ancho de un pincel)
//  - precisión: qué parte de tus trazos cae dentro del modelo (con algo de tolerancia)
//  - puntuación: media armónica de ambas, 0–100 (alta solo si cubres el modelo SIN salirte)
import { drawGuide } from './guideGlyph'

const SIZE = 160 // lienzo de evaluación (cuadrado, en px): suficiente y rápido
const TOLERANCE = SIZE * 0.035 // margen alrededor del modelo que aún cuenta como "dentro"
const BRUSH = SIZE / 12 // ancho con el que tus trazos "cubren" el modelo (el 行書 es de pincel)
const PEN = SIZE / 45 // ancho de tus trazos tal como se ven

function mask(draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  draw(ctx)
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE)
  const out = new Uint8Array(SIZE * SIZE)
  for (let i = 0; i < out.length; i++) out[i] = data[i * 4 + 3] > 100 ? 1 : 0
  return out
}

function strokesMask(strokes, width) {
  return mask((ctx) => {
    ctx.strokeStyle = '#000'
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const stroke of strokes) {
      ctx.beginPath()
      ctx.moveTo(stroke[0].x * SIZE, stroke[0].y * SIZE)
      if (stroke.length === 1) ctx.lineTo(stroke[0].x * SIZE + 0.1, stroke[0].y * SIZE)
      for (const p of stroke.slice(1)) ctx.lineTo(p.x * SIZE, p.y * SIZE)
      ctx.stroke()
    }
  })
}

/** Proporción de `a` que también está en `b` */
function ratio(a, b) {
  let total = 0
  let both = 0
  for (let i = 0; i < a.length; i++) {
    if (!a[i]) continue
    total++
    if (b[i]) both++
  }
  return total ? both / total : 0
}

/**
 * @param {Array<Array<{ x: number, y: number }>>} strokes trazos normalizados (lienzo cuadrado)
 * @param {{ text: string, font: string }} guide kanji modelo y su fuente (ya cargada)
 * @returns {{ score: number, coverage: number, precision: number }} porcentajes 0–100
 */
export function traceScore(strokes, { text, font }) {
  if (!strokes.length) return { score: 0, coverage: 0, precision: 0 }
  const solid = '#000'
  const glyph = mask((ctx) => drawGuide(ctx, { text, font, w: SIZE, h: SIZE, color: solid }))
  const glyphTolerant = mask((ctx) => drawGuide(ctx, { text, font, w: SIZE, h: SIZE, color: solid, outline: TOLERANCE }))
  const ink = strokesMask(strokes, PEN)
  const inkBrush = strokesMask(strokes, BRUSH)

  const coverage = ratio(glyph, inkBrush)
  const precision = ratio(ink, glyphTolerant)
  const score = coverage + precision ? (2 * coverage * precision) / (coverage + precision) : 0
  const pct = (v) => Math.round(v * 100)
  return { score: pct(score), coverage: pct(coverage), precision: pct(precision) }
}
