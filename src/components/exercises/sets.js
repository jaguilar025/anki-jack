// Utilidades de los sets de ejercicios para las vistas.

/** Clave del set en el progreso y en la sesión guardada (aparte de las listas de vocabulario) */
export const sessionKey = (id) => `exercise:${id}`

/** Nombre visible del set: su "titulo" si lo trae; si no, "Lección <n>" (o el nombre del archivo) */
export function setLabel(set, t) {
  if (!set) return ''
  if (set.title) return set.title
  return set.number !== null ? t('exercises.setName', { n: set.number }) : set.id
}
