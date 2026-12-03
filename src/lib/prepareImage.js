/**
 * Prepara una foto para enviarla al OCR: aplica la rotación EXIF (las fotos del celular suelen
 * venir "acostadas" con una marca de giro), la reduce a `maxSide` px y la pasa a JPEG.
 * Las coordenadas del OCR corresponden a esta imagen, así que es la misma que se muestra.
 * @returns {Promise<{ dataUrl: string, base64: string, width: number, height: number }>}
 */
export async function prepareImage(file, { maxSide = 2400, quality = 0.9 } = {}) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  const dataUrl = canvas.toDataURL('image/jpeg', quality)
  return { dataUrl, base64: dataUrl.slice(dataUrl.indexOf(',') + 1), width, height }
}
