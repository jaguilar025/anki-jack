// Reconocimiento de escritura a mano por trazos con el servicio de Google Input Tools (el que
// usan Google Translate y Gboard). Sin IA ni costo. Es un servicio NO oficial: puede cambiar o
// dejar de estar disponible sin aviso. Permite CORS, así que se llama directo desde el navegador.
// Reconoce desde un solo kanji hasta frases completas (kanji y kana mezclados).

const ENDPOINT = 'https://inputtools.google.com/request?itc=ja-t-i0-handwrit&app=translate'
// Alto de la "hoja" que se le describe a Google; el ancho depende de la proporción del lienzo
const AREA = 1000

// Un solo kanji (CJK unificado, incluida la extensión A)
const isKanji = (s) => /^[㐀-䶿一-鿿豈-﫿]$/u.test(s)

/**
 * Envía los trazos al reconocedor y devuelve sus candidatos tal cual.
 * @param {Array<Array<{ x: number, y: number, t: number }>>} strokes
 *   trazos en orden; cada uno es una lista de puntos normalizados (0..1, x respecto al ancho e
 *   y respecto al alto del lienzo) con tiempo en ms
 * @param {{ signal?: AbortSignal, aspect?: number, maxResults?: number }} [options]
 *   aspect: ancho / alto del lienzo (1 = cuadrado)
 */
async function recognize(strokes, { signal, aspect = 1, maxResults = 10 } = {}) {
  if (!strokes.length) return []
  const width = Math.round(AREA * aspect)
  const ink = strokes.map((stroke) => [
    stroke.map((p) => Math.round(p.x * width)),
    stroke.map((p) => Math.round(p.y * AREA)),
    stroke.map((p) => Math.round(p.t)),
  ])

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      options: 'enable_pre_space',
      requests: [
        {
          writing_guide: { writing_area_width: width, writing_area_height: AREA },
          ink,
          language: 'ja',
          max_num_results: maxResults,
        },
      ],
    }),
  })
  if (!res.ok) throw new Error(`El reconocedor respondió ${res.status}`)

  // Respuesta: ["SUCCESS", [[id, [candidato, …], …]]]
  const data = await res.json()
  if (data?.[0] !== 'SUCCESS') throw new Error('El reconocedor no pudo procesar el dibujo')
  return data[1]?.[0]?.[1] ?? []
}

/**
 * Un solo kanji (lienzo cuadrado).
 * @returns {Promise<string[]>} candidatos (solo kanji), del más al menos probable
 */
export async function recognizeKanji(strokes, { signal, max = 10 } = {}) {
  // Se piden de más porque después se filtran kana y símbolos
  const candidates = await recognize(strokes, { signal, maxResults: 30 })
  return candidates.filter(isKanji).slice(0, max)
}

/**
 * Texto libre: palabras o frases en japonés (lienzo de cualquier proporción).
 * @returns {Promise<string[]>} candidatos, del más al menos probable (sin repetir)
 */
export async function recognizeText(strokes, { signal, aspect = 1, max = 5 } = {}) {
  const candidates = await recognize(strokes, { signal, aspect, maxResults: max * 2 })
  return [...new Set(candidates.map((c) => c.trim()).filter(Boolean))].slice(0, max)
}
