import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

/**
 * Progreso del usuario. Se guarda en localStorage ('arutamo-progress'; ver lib/migrations.js para las claves antiguas).
 * Forma:
 *   { [category]: { [mode]: { score, best?, sessions?, lastTotal?, lastPlayed? } },
 *     _stats: { xp, streak, lastDay, today: { day, cards, correct, xp }, lastCategory } }
 * `_stats` va dentro del mismo objeto para que exportar/importar progreso lo incluya.
 */
const STATS_KEY = '_stats'

/** Día local en formato YYYY-MM-DD */
export function dayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function daysBetween(a, b) {
  const [ya, ma, da] = a.split('-').map(Number)
  const [yb, mb, db] = b.split('-').map(Number)
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86_400_000)
}

/** EXP necesaria para pasar del nivel `level` al siguiente */
export const xpForLevel = (level) => 100 + (level - 1) * 50

/** { level, into, needed } a partir de la EXP total */
export function levelFromXp(xp) {
  let level = 1
  let rest = Math.max(0, xp)
  while (rest >= xpForLevel(level)) {
    rest -= xpForLevel(level)
    level++
  }
  return { level, into: rest, needed: xpForLevel(level) }
}

/** EXP de una sesión: 10 por acierto + 20 por terminarla (+10 si es perfecta) */
export function sessionXp(correct, total) {
  if (!total) return 0
  return correct * 10 + 20 + (correct === total ? 10 : 0)
}

export const useProgressStore = defineStore('progress', () => {
  const progress = useLocalStorage('arutamo-progress', {})

  const stats = computed(() => {
    const s = progress.value?.[STATS_KEY] ?? {}
    return {
      xp: s.xp ?? 0,
      streak: s.streak ?? 0,
      lastDay: s.lastDay ?? null,
      today: s.today ?? null,
      lastCategory: s.lastCategory ?? null,
    }
  })

  const today = dayKey()

  /** Racha vigente: si el último día de estudio fue antes de ayer, ya se perdió */
  const streak = computed(() => {
    const { streak: n, lastDay } = stats.value
    if (!lastDay) return 0
    return daysBetween(lastDay, today) <= 1 ? n : 0
  })

  const studiedToday = computed(() => stats.value.lastDay === today)

  /** Lo estudiado hoy: { cards, correct, xp } */
  const todayStats = computed(() =>
    stats.value.today?.day === today ? stats.value.today : { day: today, cards: 0, correct: 0, xp: 0 },
  )

  const level = computed(() => levelFromXp(stats.value.xp))

  /** Resultado de una lista: { best (aciertos), lastTotal, sessions, lastPlayed } o null */
  function listStats(category) {
    return progress.value?.[category]?.study ?? null
  }

  function setProgress(value) {
    progress.value = value ?? {}
  }

  /** Suma puntos a una categoría/modo (API heredada) */
  function updateProgress(category, mode, points) {
    const next = { ...progress.value }
    next[category] = { ...next[category] }
    next[category][mode] = { score: 0, ...next[category][mode] }
    next[category][mode].score += points
    progress.value = next
  }

  /**
   * Guarda el resultado de una sesión de estudio: racha, EXP, lo de hoy y el mejor resultado
   * de la lista. Devuelve { xp, leveledUp, level, streak, firstToday }.
   */
  /**
   * Registra una sesión terminada.
   *  - missed: claves (p. ej. japonés) de las tarjetas falladas → pila de repaso de la lista
   *  - passed: claves acertadas → salen de la pila
   */
  function recordSession({ category, correct, total, missed = [], passed = [], remember = true }) {
    const gained = sessionXp(correct, total)
    const before = levelFromXp(stats.value.xp).level
    const prev = progress.value?.[STATS_KEY] ?? {}
    const day = dayKey()
    const firstToday = prev.lastDay !== day

    let nextStreak = prev.streak ?? 0
    if (!prev.lastDay) nextStreak = 1
    else if (firstToday) nextStreak = daysBetween(prev.lastDay, day) === 1 ? nextStreak + 1 : 1

    const prevToday = prev.today?.day === day ? prev.today : { day, cards: 0, correct: 0, xp: 0 }
    const xp = (prev.xp ?? 0) + gained

    const next = { ...progress.value }
    next[STATS_KEY] = {
      ...prev,
      xp,
      streak: nextStreak,
      lastDay: day,
      // remember=false (ejercicios): no pisa la última lista de vocabulario (続きから)
      ...(remember ? { lastCategory: category } : {}),
      today: {
        day,
        cards: prevToday.cards + total,
        correct: prevToday.correct + correct,
        xp: prevToday.xp + gained,
      },
    }
    const list = next[category]?.study ?? { score: 0 }
    const review = new Set(list.review ?? [])
    passed.forEach((k) => review.delete(k))
    missed.forEach((k) => review.add(k))
    next[category] = {
      ...next[category],
      study: {
        ...list,
        score: (list.score ?? 0) + correct,
        best: Math.max(list.best ?? 0, correct),
        lastTotal: total,
        sessions: (list.sessions ?? 0) + 1,
        lastPlayed: Date.now(),
        review: [...review],
      },
    }
    progress.value = next

    const after = levelFromXp(xp).level
    return { xp: gained, leveledUp: after > before, level: after, streak: nextStreak, firstToday }
  }

  /** Pila de repaso: palabras falladas pendientes, por lista y en total */
  const reviewPile = computed(() => {
    const byList = {}
    let total = 0
    for (const [cat, entry] of Object.entries(progress.value ?? {})) {
      if (cat === STATS_KEY) continue
      const n = entry?.study?.review?.length ?? 0
      if (n) {
        byList[cat] = n
        total += n
      }
    }
    return { total, byList }
  })

  function clearProgress() {
    progress.value = {}
  }

  return {
    progress,
    stats,
    streak,
    studiedToday,
    todayStats,
    level,
    listStats,
    reviewPile,
    setProgress,
    updateProgress,
    recordSession,
    clearProgress,
  }
})
