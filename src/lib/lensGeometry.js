/** Caja [x, y, w, h] que contiene varias cajas (ignora las vacías); null si no hay ninguna */
export function unionBoxes(boxes) {
  const valid = boxes.filter(Boolean)
  if (!valid.length) return null
  const x = Math.min(...valid.map((b) => b[0]))
  const y = Math.min(...valid.map((b) => b[1]))
  return [x, y, Math.max(...valid.map((b) => b[0] + b[2])) - x, Math.max(...valid.map((b) => b[1] + b[3])) - y]
}
