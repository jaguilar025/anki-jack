<script setup>
// Tarjeta del modo "elegir": la pregunta y cuatro opciones de la misma lista.
// Al tocar una opción se resuelve al momento: la correcta se marca en verde y, si fallaste,
// la tuya tiembla en rojo. Tras un acierto se avanza sola; tras un fallo, con "Siguiente".
// Teclado: 1–4 eligen, flechas mueven el foco, Enter pasa a la siguiente.
//  - props: word, options ([{ label, sub?, correct }]), config, character, paused,
//           timedOut (se agotó el tiempo: se muestra la correcta sin elegir)
//  - emits: answer(isCorrect), next, skip
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { Check, X, SkipForward, ArrowRight } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import CardPrompt from '@/components/study/CardPrompt.vue'
import Furigana from '@/components/Furigana.vue'
import { moveFocus, isNavFocused } from '@/lib/focusNav'

const props = defineProps({
  word: { type: Object, required: true },
  options: { type: Array, required: true },
  config: { type: Object, required: true },
  character: { type: Object, required: true },
  paused: { type: Boolean, default: false },
  timedOut: { type: Boolean, default: false },
})

const emit = defineEmits(['answer', 'next', 'skip'])

const { t } = useI18n()
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1]
const AUTO_NEXT_MS = 1100

const picked = ref(null)
const cardRef = ref(null)
const nextRef = ref(null)
const optionsJa = computed(() => props.config.answer === 'japanese')

const resolved = computed(() => picked.value !== null || props.timedOut)
const correctIndex = computed(() => props.options.findIndex((o) => o.correct))
const pickedRight = computed(() => picked.value !== null && props.options[picked.value]?.correct)
const answerLabel = computed(() => props.options[correctIndex.value]?.label ?? '')

let autoNext = null
watch(
  () => props.word,
  () => {
    picked.value = null
    clearTimeout(autoNext)
  },
)

function pick(i) {
  if (resolved.value || props.paused) return
  picked.value = i
  const right = Boolean(props.options[i]?.correct)
  emit('answer', right)
  if (right) autoNext = setTimeout(() => emit('next'), AUTO_NEXT_MS)
  else requestAnimationFrame(() => nextRef.value?.focus())
}

watch(
  () => props.timedOut,
  (v) => {
    if (v) requestAnimationFrame(() => nextRef.value?.focus())
  },
)

function next() {
  clearTimeout(autoNext)
  emit('next')
}

function optionState(i) {
  if (!resolved.value) return 'idle'
  if (i === correctIndex.value) return 'right'
  if (i === picked.value) return 'wrong'
  return 'dim'
}

const stateClass = {
  idle: 'bg-card text-foreground shadow-[inset_0_-3px_0_rgb(22_35_74/0.1),0_4px_12px_-6px_rgb(22_35_74/0.35)] hover:bg-primary/6 active:translate-y-0.5 active:shadow-[inset_0_-1px_0_rgb(22_35_74/0.1)]',
  right: 'bg-[#178a5f] text-white shadow-[inset_0_-3px_0_rgb(0_80_50/0.3),0_6px_16px_-6px_rgb(20_140_100/0.6)]',
  wrong: 'bg-[#d93a3f] text-white shadow-[inset_0_-3px_0_rgb(110_0_10/0.3)]',
  dim: 'bg-card/70 text-muted-foreground',
}

function animateFor(i) {
  const s = optionState(i)
  if (s === 'right') return { scale: [1, 1.035, 1], x: 0 }
  if (s === 'wrong') return { x: [0, -7, 6, -4, 2, 0], scale: 1 }
  return { scale: 1, x: 0 }
}

function handleKeyDown(e) {
  if (e.isComposing || props.paused) return
  const n = Number(e.key)
  if (n >= 1 && n <= props.options.length && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault()
    pick(n - 1)
    return
  }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    moveFocus(cardRef.value, e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1)
    return
  }
  if (e.key === 'Enter' && resolved.value && !isNavFocused(cardRef.value)) {
    e.preventDefault()
    next()
  }
}

onMounted(() => document.addEventListener('keydown', handleKeyDown))
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
  clearTimeout(autoNext)
})
</script>

<template>
  <div ref="cardRef" class="flex w-full flex-1 flex-col gap-3">
    <!-- La tarjeta ocupa el espacio libre; las opciones quedan abajo, al alcance del pulgar -->
    <div class="panel relative flex flex-1 flex-col justify-center px-5 pt-5 pb-6">
      <button
        v-if="!resolved"
        type="button"
        data-nav
        class="absolute top-1.5 right-1.5 flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        @click="emit('skip')"
      >
        {{ t('study.card.skip') }}
        <SkipForward class="size-4" :stroke-width="2.5" aria-hidden="true" />
      </button>
      <CardPrompt class="pt-6" :word="word" :config="config" :character="character" :paused="paused" />
    </div>

    <ul class="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2" :aria-label="t('study.choice.label')">
      <li v-for="(opt, i) in options" :key="`${opt.label}-${i}`" class="flex">
        <motion.button
          type="button"
          data-nav
          :disabled="resolved && optionState(i) === 'dim'"
          :aria-label="`${t('study.choice.option', { n: i + 1 })}: ${opt.label}${opt.sub ? ` (${opt.sub})` : ''}`"
          :class="[
            'relative flex min-h-[4.25rem] w-full flex-col items-center justify-center rounded-[1.125rem] px-3 py-2 text-center outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default',
            stateClass[optionState(i)],
          ]"
          :animate="animateFor(i)"
          :transition="{ duration: 0.45, ease: EASE_OUT_EXPO }"
          @click="pick(i)"
        >
          <span
            :lang="optionsJa ? 'ja' : undefined"
            :class="['leading-snug font-extrabold text-balance break-words', optionsJa ? 'text-xl' : 'text-[0.9375rem]']"
          >
            <Furigana v-if="opt.sub" :text="opt.label" :reading="opt.sub" rt-class="text-[0.55em] font-bold opacity-80" />
            <template v-else>{{ opt.label }}</template>
          </span>
          <span
            v-if="optionState(i) === 'right' || optionState(i) === 'wrong'"
            class="absolute -top-2 -right-1.5 grid size-7 place-items-center rounded-full bg-white shadow-md"
            aria-hidden="true"
          >
            <Check v-if="optionState(i) === 'right'" class="size-4 text-[#1f9a6f]" :stroke-width="3.5" />
            <X v-else class="size-4 text-destructive" :stroke-width="3.5" />
          </span>
        </motion.button>
      </li>
    </ul>

    <!-- Resultado de la tarjeta y "Siguiente" (el hueco se reserva para que nada salte) -->
    <div class="min-h-[3.25rem]" aria-live="polite">
      <AnimatePresence>
        <motion.div
          v-if="resolved"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.4, ease: EASE_OUT_EXPO }"
          class="flex items-center gap-2"
        >
          <!-- Las opciones ya marcan la correcta: el resultado en texto solo para lectores de pantalla -->
          <p class="sr-only" aria-live="polite">
            <template v-if="pickedRight">{{ t('study.choice.correct') }}</template>
            <i18n-t v-else :keypath="timedOut && picked === null ? 'study.choice.timeout' : 'study.choice.wrong'" tag="span" scope="global">
              <template #answer>
                <span :lang="optionsJa ? 'ja' : undefined">{{ answerLabel }}</span>
              </template>
            </i18n-t>
          </p>
          <!-- Tras un acierto se avanza sola: el botón solo hace falta tras un fallo o si se acaba el tiempo -->
          <button
            v-if="!pickedRight"
            ref="nextRef"
            type="button"
            data-nav
            class="ribbon w-full justify-center px-5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            @click="next"
          >
            {{ t('study.card.next') }}
            <ArrowRight class="size-5" :stroke-width="2.75" aria-hidden="true" />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  </div>
</template>
