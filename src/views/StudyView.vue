<script setup>
// Sesión de estudio de una lista. Arriba, el encabezado con el reloj de la tarjeta (solo si se
// eligió un tiempo) y la pausa; debajo, el progreso de la ronda en una barra por tramos. Dos modos de respuesta: elegir entre cuatro
// (por defecto) o escribir (?input=type). La sesión se guarda al pasar de tarjeta para poder
// reanudarla, y al terminar una ronda completa se registra el progreso (EXP, racha, mejor nota
// y la pila de repaso: falladas entran, acertadas salen).
//
// Tamaño de ronda (?round=10|20|0, 0 = toda la lista): se baraja la lista y se toman primero
// las palabras pendientes de repaso de esa lista y luego el resto al azar, hasta llenar la ronda.
// ?review=1: la ronda es solo la pila de repaso de la lista (si está vacía, ronda normal).
import { ref, computed, watch, nextTick, onMounted, onUnmounted, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { motion } from 'motion-v'
import { useI18n } from 'vue-i18n'
import { Pause, Play, RotateCcw } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import StudyCard from '@/components/StudyCard.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import ChoiceCard from '@/components/study/ChoiceCard.vue'
import StudyTimer from '@/components/study/StudyTimer.vue'
import StudyResults from '@/components/study/StudyResults.vue'
import { loadSession, saveSession, clearSession } from '@/components/study/session'
import { Characters } from '@/data/voicevox-characters'
import { useAudio } from '@/composables/useAudio'
import { useCategoriesStore } from '@/stores/categories'
import { useVoiceStore } from '@/stores/voice'
import { useProgressStore } from '@/stores/progress'
import { useCompanion } from '@/composables/useCompanion'
import { CONFLICTS } from '@/stores/practice'
import { parseShowParam } from '@/lib/showOptions'
import { listLabel } from '@/components/words/vocab'

// Construye la configuración de práctica desde los parámetros de la URL.
// Admite el formato nuevo (show/answer) y hace fallback al antiguo `mode`.
// En `show`, el antiguo 'japanese' equivale a 'kanji' + 'furigana'.
function parseStudyConfig(showParam, answerParam, legacyMode) {
  if (showParam !== null || answerParam !== null) {
    const answer = answerParam === 'japanese' ? 'japanese' : 'english'
    // Lo que delataría la respuesta (enseñar la traducción y responder la traducción) se quita;
    // si no queda nada, se mantiene lo pedido para no dejar la tarjeta vacía (enlaces antiguos)
    const asked = parseShowParam(showParam)
    const show = asked.filter((k) => !CONFLICTS[answer].includes(k))
    return { show: show.length ? show : asked, answer }
  }

  switch (legacyMode) {
    case '0':
      return { show: ['audio'], answer: 'japanese' }
    case '1':
      return { show: ['kanji', 'furigana', 'audio'], answer: 'japanese' }
    case '2':
      return { show: ['english'], answer: 'japanese' }
    case '3':
      return { show: ['kanji', 'furigana', 'audio'], answer: 'english' }
    default:
      return { show: [], answer: 'english' }
  }
}

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const categoriesStore = useCategoriesStore()
const voiceStore = useVoiceStore()
const progress = useProgressStore()

// Los query params pueden ser string, array o undefined: se normalizan a string | null
const getParam = (key) => {
  const v = route.query[key]
  const s = Array.isArray(v) ? v[0] : v
  return s ?? null
}

const categoryParam = computed(() => getParam('category'))
const config = computed(() => {
  const base = parseStudyConfig(getParam('show'), getParam('answer'), getParam('mode'))
  // ?autoplay=1: reproducir el audio de cada tarjeta al cargarla (solo si se muestra el audio)
  return { ...base, autoPlay: getParam('autoplay') === '1' && base.show.includes('audio') }
})
// ?input=type: escribir la respuesta; si no, elegir entre cuatro
const choiceMode = computed(() => getParam('input') !== 'type')

// Segundos por tarjeta (?time=). 0, sin valor o inválido = sin límite.
const timerSeconds = computed(() => {
  const n = Number(getParam('time'))
  return Number.isFinite(n) && n > 0 ? n : 0
})
// Tarjetas por ronda (?round=). 0 = toda la lista; sin valor = 10; inválido = toda.
const roundSize = computed(() => {
  const raw = getParam('round')
  if (raw === null || raw === '') return 10
  const n = Math.floor(Number(raw))
  return Number.isFinite(n) && n > 0 ? n : 0
})
const reviewMode = computed(() => getParam('review') === '1')
const timed = computed(() => timerSeconds.value > 0)
const TIMER_MS = computed(() => timerSeconds.value * 1000)
const TICK_MS = 100

const currentIndex = ref(0)
const correctCount = ref(0)
const showResult = ref(false)
const isCorrect = ref(null)
const revealed = ref(false)
// Se agotó el tiempo en modo elegir: se enseña la correcta y se espera a "Siguiente"
const timedOutCard = ref(false)
const gameOver = ref(false)
const words = ref([])
// Mazo completo de la categoría (para "Otra vez" desde cualquier ronda).
const fullDeck = ref([])
// Acierto/fallo de cada tarjeta respondida en la ronda (para el progreso y la sesión guardada)
const results = ref([])
// Número de ronda de repaso (0 = ronda normal con todo el mazo).
const reviewRound = ref(0)
const timeLeftMs = ref(TIMER_MS.value)
const paused = ref(false)
// Sesión guardada pendiente de "Reanudar" / "Empezar de nuevo"
const pendingSession = ref(null)
// Resultado de recordSession de la ronda terminada (null en repasos)
const reward = ref(null)
let recorded = false
// Evita que el timeout se dispare más de una vez por pregunta.
let timedOut = false

// Palabras falladas en la ronda actual
const failedWords = computed(() => words.value.filter((_, i) => i < results.value.length && !results.value[i]))

const character = computed(() => {
  const c = voiceStore.character
  if (c) {
    return { name: c.title, value: c.id_style_default.toString(), word: c.word }
  }
  return {
    name: Characters[0].name,
    value: Characters[0].styles[0].id.toString(),
    word: Characters[0].word,
  }
})
const { name: companionName } = useCompanion()

const { playAudio, stopAllAudio } = useAudio()

function leave(path = '/words/vocab') {
  stopAllAudio()
  router.push(path)
}

watch(
  [categoryParam, () => config.value.show.length],
  () => {
    if (!categoryParam.value || config.value.show.length === 0) {
      leave()
      return
    }

    // Obtener todas las categorías (predefinidas + personalizadas)
    const categoryWords = categoriesStore.allCategories[categoryParam.value]

    if (!categoryWords) {
      leave()
      return
    }

    fullDeck.value = categoryWords
    // ¿Hay una sesión a medias de esta lista? Se ofrece antes de empezar
    const saved = loadSession(categoryParam.value, categoryWords.length)
    if (saved && saved.index > 0) {
      pendingSession.value = saved
      words.value = []
      return
    }
    startRound(buildDeck(), 0)
  },
  { immediate: true },
)

// Reinicia el temporizador y las banderas al cambiar de pregunta.
watch(
  [currentIndex, TIMER_MS, words],
  () => {
    timeLeftMs.value = TIMER_MS.value
    timedOut = false
    timedOutCard.value = false
  },
  { immediate: true },
)

// La tarjeta está resuelta: en modo elegir, al responder; al escribir, al acertar o ver la respuesta
const resolved = computed(() =>
  choiceMode.value
    ? showResult.value || revealed.value || timedOutCard.value
    : (showResult.value && isCorrect.value) || revealed.value,
)

// El temporizador corre mientras la pregunta está activa (sin resolver) y sin pausa.
const timerActive = computed(
  () =>
    timed.value &&
    !paused.value &&
    !gameOver.value &&
    !pendingSession.value &&
    words.value.length > 0 &&
    !resolved.value,
)

watch(
  [timerActive, currentIndex],
  (_, __, onCleanup) => {
    if (!timerActive.value) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      timeLeftMs.value = Math.max(0, timeLeftMs.value - (now - last))
      last = now
    }, TICK_MS)
    onCleanup(() => clearInterval(id))
  },
  { immediate: true },
)

// Al agotarse el tiempo (nunca en pausa) la tarjeta cuenta como fallada. Al escribir se avanza
// sola, como siempre; al elegir se enseña la correcta y se espera a "Siguiente".
watch([timeLeftMs, timerActive], () => {
  if (timeLeftMs.value > 0 || !timerActive.value || timedOut) return
  timedOut = true
  stopAllAudio()
  if (choiceMode.value) timedOutCard.value = true
  else goNext()
})

// --- Pausa: botón, Escape y automática al salir de la pestaña o de la ventana ---
function autoPause() {
  if (timerActive.value) paused.value = true
}
function onVisibility() {
  if (document.visibilityState === 'hidden') autoPause()
}
function onKeyDown(e) {
  if (e.key === 'Escape' && !e.isComposing && timed.value && !gameOver.value && words.value.length) {
    if (paused.value) paused.value = false
    else autoPause()
  }
}
// Al pausar, el foco va a "Seguir"
const resumeBtn = useTemplateRef('resumeBtn')
watch(paused, async (p) => {
  if (!p) return
  await nextTick()
  resumeBtn.value?.focus()
})
onMounted(() => {
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('blur', autoPause)
  document.addEventListener('keydown', onKeyDown)
})
onUnmounted(() => {
  document.removeEventListener('visibilitychange', onVisibility)
  window.removeEventListener('blur', autoPause)
  document.removeEventListener('keydown', onKeyDown)
  stopAllAudio()
})

const CORRECT_MESSAGES = [
  '正解です！',
  '合っています！',
  'その通りです！',
  'まるです！',
  'よくできました！',
  '完璧です！',
]
const INCORRECT_MESSAGES = [
  '不正解です！',
  '違います！',
  '間違いです！',
  '残念、不正解です。',
  'それは間違っています！',
]

async function handleAnswer(isAnswerCorrect) {
  // Al escribir se puede reintentar tras fallar: el acierto solo cuenta una vez
  const wasCorrect = showResult.value && isCorrect.value
  isCorrect.value = isAnswerCorrect
  showResult.value = true

  const messages = isAnswerCorrect ? CORRECT_MESSAGES : INCORRECT_MESSAGES
  if (isAnswerCorrect && !wasCorrect) correctCount.value++
  const audio = messages[Math.floor(Math.random() * messages.length)]
  await playAudio(audio, character.value.value.toString())
}

function handleSeeAnswer() {
  // Ver la respuesta cuenta como incorrecta (no suma al conteo de aciertos).
  revealed.value = true
}

// Guarda el punto actual (entre tarjetas) para poder reanudar
function persist() {
  const deck = fullDeck.value
  saveSession(categoryParam.value, {
    deckSize: deck.length,
    order: words.value.map((w) => deck.indexOf(w)),
    index: currentIndex.value,
    results: results.value,
    reviewRound: reviewRound.value,
  })
}

// Avanza a la siguiente pregunta (o termina). Las preguntas no acertadas
// (incorrecta, ver respuesta, saltar o tiempo agotado) se registran como falladas.
function goNext() {
  // La voz del resultado ("¡Correcto!") se deja terminar: la siguiente tarjeta espera a que
  // acabe antes de leer su palabra (ver CardPrompt / waitForVoice)
  if (!currentWord.value) return
  results.value = [...results.value, Boolean(showResult.value && isCorrect.value)]
  showResult.value = false
  isCorrect.value = null
  revealed.value = false
  if (currentIndex.value < words.value.length - 1) {
    currentIndex.value++
    persist()
  } else {
    finishRound()
  }
}

// Fin de ronda: la sesión guardada ya no sirve y, si era la lista completa, se registra
// el progreso una sola vez.
function finishRound() {
  gameOver.value = true
  paused.value = false
  clearSession(categoryParam.value)
  if (reviewRound.value === 0 && !recorded) {
    recorded = true
    // Clave de cada palabra en la pila de repaso: su forma en japonés
    const keys = (ok) => words.value.filter((_, i) => results.value[i] === ok).map((w) => w.japanese_advance)
    reward.value = progress.recordSession({
      category: categoryParam.value,
      correct: correctCount.value,
      total: words.value.length,
      missed: keys(false),
      passed: keys(true),
    })
  }
}

// Saltar: marca la pregunta como incorrecta y pasa a la siguiente.
function handleSkip() {
  stopAllAudio()
  showResult.value = false
  goNext()
}

// Inicia una ronda con las palabras dadas (barajadas) y limpia el estado.
function startRound(list, round) {
  pendingSession.value = null
  currentIndex.value = 0
  correctCount.value = 0
  gameOver.value = false
  showResult.value = false
  isCorrect.value = null
  revealed.value = false
  paused.value = false
  timeLeftMs.value = TIMER_MS.value
  timedOut = false
  results.value = []
  reward.value = null
  recorded = false
  reviewRound.value = round
  words.value = shuffle(list)
  persist()
}

// Mazo de una ronda nueva. Con ?review=1, solo la pila de repaso de la lista (si queda algo);
// si no, las pendientes de repaso primero y el resto al azar, hasta el tamaño de ronda.
function buildDeck() {
  const deck = fullDeck.value
  const pile = new Set(progress.listStats(categoryParam.value)?.review ?? [])
  const pending = shuffle(deck.filter((w) => pile.has(w.japanese_advance)))
  const size = roundSize.value
  const cap = (list) => (size > 0 ? list.slice(0, size) : list)
  if (reviewMode.value && pending.length) return cap(pending)
  const rest = shuffle(deck.filter((w) => !pile.has(w.japanese_advance)))
  return cap([...pending, ...rest])
}

function shuffle(list) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// "Reanudar": recupera orden, posición y resultados de la sesión guardada
function handleResume() {
  const s = pendingSession.value
  if (!s) return
  pendingSession.value = null
  const deck = fullDeck.value
  words.value = s.order.map((i) => deck[i])
  results.value = [...s.results]
  correctCount.value = s.results.filter(Boolean).length
  reviewRound.value = s.reviewRound ?? 0
  currentIndex.value = s.index
  gameOver.value = false
  showResult.value = false
  isCorrect.value = null
  revealed.value = false
  paused.value = false
  reward.value = null
  recorded = false
  timeLeftMs.value = TIMER_MS.value
  timedOut = false
}

function handleStartOver() {
  clearSession(categoryParam.value)
  startRound(buildDeck(), 0)
}

// "Otra vez": una ronda nueva de la lista (con la pila de repaso ya actualizada)
function handleRestart() {
  startRound(buildDeck(), 0)
}

// Nueva ronda solo con las palabras falladas en la ronda anterior.
function handleReviewFailed() {
  if (failedWords.value.length === 0) return
  startRound(failedWords.value, reviewRound.value + 1)
}

const currentWord = computed(() => words.value[currentIndex.value])
const total = computed(() => words.value.length)

// --- Modo elegir: cuatro opciones de la misma lista, sin repetir el texto de la respuesta ---
const answerText = (w) =>
  config.value.answer === 'japanese' ? w.japanese_advance : (w.spanish ?? w.english ?? '')
const options = ref([])
watch(
  [currentWord, () => config.value.answer, fullDeck],
  () => {
    const word = currentWord.value
    if (!word) {
      options.value = []
      return
    }
    const right = answerText(word)
    const seen = new Set([right])
    const distractors = []
    for (const w of shuffle(fullDeck.value)) {
      const label = answerText(w)
      if (!label || seen.has(label)) continue
      seen.add(label)
      distractors.push(w)
      if (distractors.length === 3) break
    }
    const sub = (w) =>
      config.value.answer === 'japanese' && w.japanese_basic !== w.japanese_advance ? w.japanese_basic : ''
    options.value = shuffle([
      { label: right, sub: sub(word), correct: true },
      ...distractors.map((w) => ({ label: answerText(w), sub: sub(w), correct: false })),
    ])
  },
  { immediate: true },
)

const headerSubtitle = computed(() => {
  if (gameOver.value || pendingSession.value || !total.value) return ''
  const pos = t('study.progressLabel', { n: Math.min(currentIndex.value + 1, total.value), total: total.value })
  return reviewRound.value > 0 ? `${t('study.review', { n: reviewRound.value })} · ${pos}` : pos
})
</script>

<template>
  <main class="bg-sky-world flex min-h-dvh flex-col">
    <AppHeader :title="categoryParam ? listLabel(categoryParam, t) : ''" :subtitle="headerSubtitle" back="/words/vocab">
      <template v-if="timed && words.length && !gameOver" #actions>
        <StudyTimer :remaining-ms="timeLeftMs" :total-ms="TIMER_MS" :paused="paused" />
        <button
          type="button"
          class="grid size-11 place-items-center rounded-full text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
          :aria-label="paused ? t('study.timer.resume') : t('study.timer.pause')"
          :aria-pressed="paused"
          :disabled="!paused && !timerActive"
          @click="paused = !paused"
        >
          <Play v-if="paused" class="size-5" fill="currentColor" :stroke-width="0" />
          <Pause v-else class="size-5" fill="currentColor" :stroke-width="0" />
        </button>
      </template>
    </AppHeader>

    <div class="mx-auto flex w-full max-w-md flex-1 flex-col px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <!-- Sesión a medias: reanudar o empezar de nuevo -->
      <section v-if="pendingSession" class="flex flex-1 flex-col justify-center gap-4">
        <CompanionBubble ja="おかえり！続[つづ]きからやる？" :sub="t('study.session.title')" :name="companionName" tail="none" />
        <p class="panel px-4 py-3 text-sm font-bold text-muted-foreground">
          {{ t('study.session.detail', { n: pendingSession.index + 1, total: pendingSession.order.length, correct: pendingSession.correct }) }}
        </p>
        <div class="flex flex-col gap-2.5">
          <button type="button" class="ribbon w-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" @click="handleResume">
            <Play class="size-5" fill="currentColor" :stroke-width="0" aria-hidden="true" />
            {{ t('study.session.resume') }}
          </button>
          <button
            type="button"
            class="panel flex min-h-12 w-full items-center justify-center gap-2 font-extrabold text-primary outline-none active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
            @click="handleStartOver"
          >
            <RotateCcw class="size-5" :stroke-width="2.5" aria-hidden="true" />
            {{ t('study.session.restart') }}
          </button>
        </div>
      </section>

      <p v-else-if="words.length === 0" class="m-auto font-bold text-muted-foreground">{{ t('study.loading') }}</p>

      <template v-else>
        <ProgressBar
          v-if="!gameOver"
          class="mt-1 mb-4"
          :total="total"
          :current="currentIndex"
          :results="results"
          :label="t('study.progressLabel', { n: Math.min(currentIndex + 1, total), total })"
        />

        <div :class="['relative flex flex-1 flex-col pb-4', choiceMode && !gameOver ? 'justify-end' : 'justify-center']">
          <motion.div
            :key="gameOver ? 'results' : `${reviewRound}-${currentIndex}`"
            :initial="{ opacity: 0, x: 24 }"
            :animate="{ opacity: 1, x: 0 }"
            :transition="{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }"
            :class="['w-full transition-[filter] duration-200', choiceMode && !gameOver && 'flex flex-1 flex-col', paused && 'pointer-events-none blur-md select-none']"
            :inert="paused || undefined"
            :aria-hidden="paused || undefined"
          >
            <StudyResults
              v-if="gameOver"
              :correct="correctCount"
              :total="total"
              :failed-count="failedWords.length"
              :review-round="reviewRound"
              :reward="reward"
              :companion-name="companionName"
              @review="handleReviewFailed"
              @again="handleRestart"
              @home="leave('/main')"
            />
            <ChoiceCard
              v-else-if="choiceMode"
              :word="currentWord"
              :options="options"
              :config="config"
              :character="character"
              :paused="paused"
              :timed-out="timedOutCard"
              @answer="handleAnswer"
              @skip="handleSkip"
              @next="goNext"
            />
            <StudyCard
              v-else
              :word="currentWord"
              :config="config"
              :show-result="showResult"
              :is-correct="isCorrect"
              :character="character"
              :paused="paused"
              @answer="handleAnswer"
              @see-answer="handleSeeAnswer"
              @skip="handleSkip"
              @next="goNext"
            />
          </motion.div>

          <!-- Pausa: tapa la tarjeta para que el tiempo parado no sirva de pista -->
          <div v-if="paused" class="absolute inset-0 z-10 grid place-items-center px-4">
            <div class="panel flex w-full max-w-xs flex-col items-center gap-3 px-5 py-5 text-center" role="dialog" :aria-label="t('study.timer.paused')">
              <Pause class="size-8 text-primary" fill="currentColor" :stroke-width="0" aria-hidden="true" />
              <p class="text-lg font-extrabold">{{ t('study.timer.paused') }}</p>
              <p class="text-sm font-bold text-muted-foreground text-pretty">{{ t('study.timer.pausedHint') }}</p>
              <button
                type="button"
                class="ribbon ribbon-sky w-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                ref="resumeBtn"
                @click="paused = false"
              >
                <Play class="size-5" fill="currentColor" :stroke-width="0" aria-hidden="true" />
                {{ t('study.timer.resume') }}
              </button>
            </div>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>
