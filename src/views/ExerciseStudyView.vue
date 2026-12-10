<script setup>
// Sesión de un set de ejercicios de gramática (completar el hueco). Misma mecánica que la de
// vocabulario (StudyView) pero más simple: la ronda es siempre el set entero (barajado), la
// oración siempre se ve y el audio nunca suena solo.
//  - ?set=<id del archivo>  (src/data/excercices/<id>.json)
//  - ?input=choice|type     elegir entre las opciones del ejercicio o escribir la respuesta
//  - ?time=<s>              segundos por tarjeta (0 = sin límite)
// Al agotarse el tiempo la tarjeta cuenta como fallada y se enseña la explicación. La sesión
// se guarda al pasar de tarjeta para poder reanudarla; al terminar la ronda completa se suma
// la EXP y la racha (sin tocar la "última lista" de vocabulario).
import { ref, computed, watch, nextTick, onMounted, onUnmounted, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { motion } from 'motion-v'
import { useI18n } from 'vue-i18n'
import { Pause, Play, RotateCcw } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import StudyTimer from '@/components/study/StudyTimer.vue'
import StudyResults from '@/components/study/StudyResults.vue'
import ExerciseCard from '@/components/exercises/ExerciseCard.vue'
import { loadSession, saveSession, clearSession } from '@/components/study/session'
import { exerciseSetById } from '@/data/excercices'
import { setLabel, sessionKey } from '@/components/exercises/sets'
import { Characters } from '@/data/voicevox-characters'
import { useAudio } from '@/composables/useAudio'
import { useVoiceStore } from '@/stores/voice'
import { useProgressStore } from '@/stores/progress'
import { useCompanion } from '@/composables/useCompanion'

const LIST_PATH = '/words/exercises'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const voiceStore = useVoiceStore()
const progress = useProgressStore()
const { name: companionName } = useCompanion()
const { stopAllAudio } = useAudio()

const getParam = (key) => {
  const v = route.query[key]
  return (Array.isArray(v) ? v[0] : v) ?? null
}

const setParam = computed(() => getParam('set'))
const set = computed(() => exerciseSetById[setParam.value] ?? null)
const mode = computed(() => (getParam('input') === 'type' ? 'type' : 'choice'))
const timerSeconds = computed(() => {
  const n = Number(getParam('time'))
  return Number.isFinite(n) && n > 0 ? n : 0
})
const timed = computed(() => timerSeconds.value > 0)
const TIMER_MS = computed(() => timerSeconds.value * 1000)
const TICK_MS = 100

const items = ref([])
const currentIndex = ref(0)
const results = ref([])
// La tarjeta actual ya se respondió (acierto o fallo) y su resultado
const answered = ref(null)
const timedOutCard = ref(false)
const gameOver = ref(false)
const reviewRound = ref(0)
const timeLeftMs = ref(TIMER_MS.value)
const paused = ref(false)
const pendingSession = ref(null)
const reward = ref(null)
let recorded = false
let timedOut = false

const current = computed(() => items.value[currentIndex.value])
const total = computed(() => items.value.length)
const correctCount = computed(() => results.value.filter(Boolean).length + (answered.value === true ? 1 : 0))
const failedItems = computed(() => items.value.filter((_, i) => i < results.value.length && !results.value[i]))

const character = computed(() => {
  const c = voiceStore.character
  if (c) return { value: c.id_style_default.toString() }
  return { value: Characters[0].styles[0].id.toString() }
})

function leave(path = LIST_PATH) {
  stopAllAudio()
  router.push(path)
}

function shuffle(list) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Las opciones de cada tarjeta, barajadas una vez por tarjeta
const options = computed(() => (current.value ? shuffle(current.value.opciones) : []))

watch(
  set,
  (s) => {
    if (!s) {
      leave()
      return
    }
    const saved = loadSession(sessionKey(s.id), s.items.length)
    if (saved && saved.index > 0) {
      pendingSession.value = saved
      items.value = []
      return
    }
    startRound(s.items, 0)
  },
  { immediate: true },
)

function resetCard() {
  answered.value = null
  timedOutCard.value = false
  timeLeftMs.value = TIMER_MS.value
  timedOut = false
}

function persist() {
  const deck = set.value.items
  saveSession(sessionKey(set.value.id), {
    deckSize: deck.length,
    order: items.value.map((it) => deck.indexOf(it)),
    index: currentIndex.value,
    results: results.value,
    reviewRound: reviewRound.value,
  })
}

function startRound(list, round) {
  pendingSession.value = null
  items.value = shuffle(list)
  currentIndex.value = 0
  results.value = []
  reviewRound.value = round
  gameOver.value = false
  paused.value = false
  reward.value = null
  recorded = false
  resetCard()
  persist()
}

function handleResume() {
  const s = pendingSession.value
  if (!s) return
  pendingSession.value = null
  const deck = set.value.items
  items.value = s.order.map((i) => deck[i])
  results.value = [...s.results]
  reviewRound.value = s.reviewRound ?? 0
  currentIndex.value = s.index
  gameOver.value = false
  paused.value = false
  reward.value = null
  recorded = false
  resetCard()
}

function handleStartOver() {
  clearSession(sessionKey(set.value.id))
  startRound(set.value.items, 0)
}

// --- Reloj por tarjeta ---
const timerActive = computed(
  () =>
    timed.value &&
    !paused.value &&
    !gameOver.value &&
    !pendingSession.value &&
    items.value.length > 0 &&
    answered.value === null &&
    !timedOutCard.value,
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

watch([timeLeftMs, timerActive], () => {
  if (timeLeftMs.value > 0 || !timerActive.value || timedOut) return
  timedOut = true
  stopAllAudio()
  timedOutCard.value = true
})

// --- Pausa: botón, Escape y automática al salir de la pestaña o de la ventana ---
function autoPause() {
  if (timerActive.value) paused.value = true
}
function onVisibility() {
  if (document.visibilityState === 'hidden') autoPause()
}
function onKeyDown(e) {
  if (e.key === 'Escape' && !e.isComposing && timed.value && !gameOver.value && items.value.length) {
    if (paused.value) paused.value = false
    else autoPause()
  }
}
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

// --- Respuestas ---
function handleAnswer(ok) {
  if (answered.value !== null) return
  answered.value = ok
}

function goNext() {
  if (!current.value) return
  stopAllAudio()
  results.value = [...results.value, answered.value === true]
  if (currentIndex.value < items.value.length - 1) {
    currentIndex.value++
    resetCard()
    persist()
  } else {
    answered.value = null
    finishRound()
  }
}

function finishRound() {
  gameOver.value = true
  paused.value = false
  clearSession(sessionKey(set.value.id))
  if (reviewRound.value === 0 && !recorded) {
    recorded = true
    reward.value = progress.recordSession({
      category: sessionKey(set.value.id),
      correct: correctCount.value,
      total: items.value.length,
      remember: false,
    })
  }
}

function handleRestart() {
  startRound(set.value.items, 0)
}

function handleReviewFailed() {
  if (failedItems.value.length === 0) return
  startRound(failedItems.value, reviewRound.value + 1)
}

const title = computed(() => (set.value ? setLabel(set.value, t) : ''))
const headerSubtitle = computed(() => {
  if (gameOver.value || pendingSession.value || !total.value) return ''
  const pos = t('study.progressLabel', { n: Math.min(currentIndex.value + 1, total.value), total: total.value })
  return reviewRound.value > 0 ? `${t('study.review', { n: reviewRound.value })} · ${pos}` : pos
})
</script>

<template>
  <main class="bg-sky-world flex min-h-dvh flex-col">
    <AppHeader :title="title" :subtitle="headerSubtitle" :back="LIST_PATH">
      <template v-if="timed && items.length && !gameOver" #actions>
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

      <p v-else-if="items.length === 0" class="m-auto font-bold text-muted-foreground">{{ t('study.loading') }}</p>

      <template v-else>
        <ProgressBar
          v-if="!gameOver"
          class="mt-1 mb-4"
          :total="total"
          :current="currentIndex"
          :results="results"
          :label="t('study.progressLabel', { n: Math.min(currentIndex + 1, total), total })"
        />

        <div :class="['relative flex flex-1 flex-col pb-4', gameOver ? 'justify-center' : 'justify-end']">
          <motion.div
            :key="gameOver ? 'results' : `${reviewRound}-${currentIndex}`"
            :initial="{ opacity: 0, x: 24 }"
            :animate="{ opacity: 1, x: 0 }"
            :transition="{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }"
            :class="['w-full transition-[filter] duration-200', !gameOver && 'flex flex-1 flex-col', paused && 'pointer-events-none blur-md select-none']"
            :inert="paused || undefined"
            :aria-hidden="paused || undefined"
          >
            <StudyResults
              v-if="gameOver"
              :correct="correctCount"
              :total="total"
              :failed-count="failedItems.length"
              :review-round="reviewRound"
              :reward="reward"
              :companion-name="companionName"
              @review="handleReviewFailed"
              @again="handleRestart"
              @home="leave('/main')"
            />
            <ExerciseCard
              v-else
              :item="current"
              :options="options"
              :mode="mode"
              :character="character"
              :paused="paused"
              :timed-out="timedOutCard"
              @answer="handleAnswer"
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
                ref="resumeBtn"
                type="button"
                class="ribbon ribbon-sky w-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
