/**
 * Migraciones de datos guardados en localStorage. Se ejecutan una sola vez, al arrancar la
 * app y antes de que las stores lean nada.
 */

/**
 * La app pasó a llamarse アルタモ (Arutamo). Las claves con los nombres anteriores
 * ("nihongo-study-…", "anki-jack-…") se trasladan a las nuevas sin perder datos.
 */
const RENAMED_KEYS = {
  'nihongo-study-progress': 'arutamo-progress',
  'nihongo-study-custom-categories': 'arutamo-custom-categories',
  'anki-jack-auto-audio': 'arutamo-auto-audio',
}

function migrateRenamedKeys() {
  for (const [from, to] of Object.entries(RENAMED_KEYS)) {
    const value = localStorage.getItem(from)
    if (value === null) continue
    // Si ya hubiera datos con la clave nueva, se conservan esos
    if (localStorage.getItem(to) === null) localStorage.setItem(to, value)
    localStorage.removeItem(from)
  }
}

const cacheMoves = new Map()

/**
 * Traslada el contenido de un caché de la Cache API a otro con nombre nuevo y borra el
 * antiguo. Se ejecuta una sola vez por sesión; quien use el caché nuevo debe esperar la
 * promesa antes de leerlo.
 * @returns {Promise<void>}
 */
export function moveCache(from, to) {
  if (typeof caches === 'undefined') return Promise.resolve()
  if (!cacheMoves.has(from)) {
    const move = (async () => {
      if (!(await caches.has(from))) return
      const [source, target] = await Promise.all([caches.open(from), caches.open(to)])
      for (const request of await source.keys()) {
        if (await target.match(request)) continue
        const response = await source.match(request)
        if (response) await target.put(request, response)
      }
      await caches.delete(from)
    })().catch((error) => console.error(`Error trasladando el caché ${from}:`, error))
    cacheMoves.set(from, move)
  }
  return cacheMoves.get(from)
}

/**
 * El curso ISI pasó a llamarse ARES: las listas cambiaron de nombre
 * ("ISI VOCAB 10" → "ARES VOCAB 10", "Kanjis ISI 1 & 2" → "Kanjis ARES 1 & 2").
 * El nombre de la lista es la clave del progreso, de la última lista elegida y de las
 * sesiones a medias, así que se trasladan a los nombres nuevos para no perderlos.
 */
const ARES_DONE_KEY = 'migration-isi-to-ares'

const renameList = (name) =>
  typeof name === 'string' ? name.replace(/^ISI VOCAB /, 'ARES VOCAB ').replace(/^Kanjis ISI /, 'Kanjis ARES ') : name

function migrateIsiToAres() {
  if (localStorage.getItem(ARES_DONE_KEY)) return

  // Progreso: { [lista]: {...}, _stats: { lastCategory, ... } }
  const PROGRESS_KEY = 'arutamo-progress'
  const rawProgress = localStorage.getItem(PROGRESS_KEY)
  if (rawProgress) {
    const progress = JSON.parse(rawProgress)
    if (progress && typeof progress === 'object') {
      const next = {}
      for (const [list, value] of Object.entries(progress)) {
        const target = renameList(list)
        // Si ya hubiera datos con el nombre nuevo, se conservan esos
        if (!(target in next) || target === list) next[target] = value
      }
      if (next._stats?.lastCategory) next._stats.lastCategory = renameList(next._stats.lastCategory)
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
    }
  }

  // Última lista elegida (useLocalStorage la guarda como texto plano)
  const LAST_KEY = 'practice-last-category'
  const last = localStorage.getItem(LAST_KEY)
  if (last) localStorage.setItem(LAST_KEY, renameList(last))

  // Sesiones a medias: "study-session:<lista>"
  const PREFIX = 'study-session:'
  const sessionKeys = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key?.startsWith(PREFIX)) sessionKeys.push(key)
  }
  for (const key of sessionKeys) {
    const target = PREFIX + renameList(key.slice(PREFIX.length))
    if (target === key) continue
    if (!localStorage.getItem(target)) localStorage.setItem(target, localStorage.getItem(key))
    localStorage.removeItem(key)
  }

  localStorage.setItem(ARES_DONE_KEY, '1')
}

export function runMigrations() {
  if (typeof localStorage === 'undefined') return
  // En orden: la de ISI → ARES ya lee la clave de progreso con el nombre nuevo
  for (const migrate of [migrateRenamedKeys, migrateIsiToAres]) {
    try {
      migrate()
    } catch (error) {
      // Datos corruptos: mejor arrancar la app que bloquearla
      console.error('Error migrando datos guardados:', error)
    }
  }
}
