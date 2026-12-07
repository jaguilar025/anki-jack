/**
 * Migraciones de datos guardados en localStorage. Se ejecutan una sola vez, al arrancar la
 * app y antes de que las stores lean nada.
 */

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
  const PROGRESS_KEY = 'nihongo-study-progress'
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
  try {
    migrateIsiToAres()
  } catch (error) {
    // Datos corruptos: mejor arrancar la app que bloquearla
    console.error('Error migrando datos guardados:', error)
  }
}
