// Kanji modelo de fondo para calcar. La misma función dibuja el modelo en el lienzo visible y en
// los lienzos de evaluación (traceScore.js), así coinciden exactamente en tamaño y posición.

/** Proporción del lado del lienzo que ocupa el kanji modelo */
const GLYPH_SCALE = 0.82

/** Carga la fuente del modelo antes de dibujar (si no, el lienzo usaría otra fuente) */
export function loadGuideFont(font) {
  return document.fonts.load(`64px "${font}"`)
}

/**
 * Dibuja `text` centrado (según su forma real, no su caja tipográfica) en un área w × h.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ text: string, font: string, w: number, h: number, color?: string, outline?: number }} o
 *   outline: grosor extra alrededor del trazo (para dar tolerancia al evaluar)
 */
export function drawGuide(ctx, { text, font, w, h, color = 'rgba(0, 0, 0, 0.18)', outline = 0 }) {
  if (!text) return
  ctx.save()
  ctx.font = `${Math.min(w, h) * GLYPH_SCALE}px "${font}"`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  const m = ctx.measureText(text)
  const glyphW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
  const glyphH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
  const x = (w - glyphW) / 2 + m.actualBoundingBoxLeft
  const y = (h - glyphH) / 2 + m.actualBoundingBoxAscent
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
  if (outline) {
    ctx.strokeStyle = color
    ctx.lineWidth = outline * 2
    ctx.lineJoin = 'round'
    ctx.strokeText(text, x, y)
  }
  ctx.restore()
}
