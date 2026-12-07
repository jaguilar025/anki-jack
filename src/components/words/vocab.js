// Utilidades de presentación de las listas de vocabulario (no cambian los datos guardados).
//  - translationLang(words): idioma real de la traducción de una lista ('spanish' | 'english' | null)
//  - folderDisplay(name): nombre legible de una carpeta de origen ({ ja, key, raw })
//  - listDisplay(name): { stage, title } para pintar una lista como "nivel" de un capítulo
//  - starsFor(correct, total): 0–3 estrellas, mismas reglas que el resultado de la ronda
//
// Los nombres internos de carpetas y listas son claves de guardado (progreso, sesiones):
// aquí solo se decide cómo se muestran.

/** Idioma de la traducción según el campo que tengan las palabras (spanish manda) */
export function translationLang(words) {
  if (!Array.isArray(words) || words.length === 0) return null
  const sample = words.slice(0, 20)
  if (sample.some((w) => w?.spanish)) return 'spanish'
  if (sample.some((w) => w?.english)) return 'english'
  return null
}

// Carpetas de origen → glifo de capítulo y clave i18n de su nombre legible
const FOLDERS = {
  'JLRC': { ja: '入門', key: 'words.chapter.jlrc' },
  'JLRC N4': { ja: 'N4', key: 'words.chapter.jlrcN4' },
  'ARES Vocab': { ja: '語彙', key: 'words.chapter.aresVocab' },
  'ARES Kanjis': { ja: '漢字', key: 'words.chapter.aresKanji' },
  'Temas generales': { ja: 'テーマ', key: 'words.chapter.topics' },
  'Sakura': { ja: 'さくら', key: 'words.chapter.sakura' },
  'Ume': { ja: 'うめ', key: 'words.chapter.ume' },
}

export function folderDisplay(name) {
  const f = FOLDERS[name]
  return f ? { ...f, raw: name } : { ja: name.slice(0, 2), key: null, raw: name }
}

// Temas conocidos de los títulos en inglés → clave i18n
const TOPICS = {
  'general vocabulary': 'words.topic.general',
  'family': 'words.topic.family',
  'locatives': 'words.topic.locatives',
  'demostratives and interrogatives': 'words.topic.demonstratives',
  'adjetives': 'words.topic.adjectives',
  'verbs': 'words.topic.verbs',
}

// "JLRC 2 - General Vocabulary", "ARES VOCAB 15", "Kanjis ARES 1 & 2", "JLRC N4 UME 5", "JLRC VERBS"
const STAGE_RE = /^(?:JLRC(?:\s+N\d)?(?:\s+(?:UME|SAKURA))?|ARES\s+VOCAB|Kanjis\s+ARES)\s+(\d+(?:\s*&\s*\d+)?)?\s*(?:-\s*)?(.*)$/i

/**
 * Cómo se pinta una lista: número de nivel (o null) y título. `t` traduce las claves.
 * Si el nombre no sigue un patrón conocido (listas propias), se usa tal cual.
 */
// Nombres de archivo sin tildes → cómo se escriben
const PLAIN = { Numeros: 'Números', Posicion: 'Posición', 'Contadores Ejemplos': 'Contadores: ejemplos' }

export function listDisplay(name, t) {
  const m = STAGE_RE.exec(name)
  if (!m) return { stage: null, title: PLAIN[name] ?? name }
  const stage = m[1] ? m[1].replace(/\d+/g, (d) => String(Number(d))).replace(/\s*&\s*/, '–') : null
  const rest = (m[2] ?? '').trim()
  const topic = TOPICS[rest.toLowerCase()]
  let title = rest
  if (topic) title = t(topic)
  else if (!rest) title = stage ? t('words.topic.lesson', { n: stage }) : name
  return { stage, title }
}

export function starsFor(correct, total) {
  if (!total) return 0
  const a = Math.min(1, correct / total)
  if (a >= 0.9) return 3
  if (a >= 0.7) return 2
  if (a >= 0.4) return 1
  return 0
}

/** Etiqueta de una línea para una lista: "2 · Lugares" (o el título si no tiene nivel) */
export function listLabel(name, t) {
  const d = listDisplay(name, t)
  return d.stage && !d.title.includes(d.stage) ? `${d.stage} · ${d.title}` : d.title
}
