<script setup>
// Tarjeta de un ejercicio de gramática: la oración (o diálogo) con el hueco y, debajo, cómo se
// responde: elegir entre las opciones del ejercicio o escribir la respuesta. Un solo intento.
// Acierto: el hueco se rellena en verde y se pasa sola a la siguiente. Fallo (o se acaba el
// tiempo, o "No lo sé"): se rellena con la correcta, se muestra la explicación y se espera a
// "Siguiente". El audio nunca suena solo: hay un botón (o Ctrl solo) que lee la oración; antes
// de responder, con una pausa en el hueco; después, completa.
// Teclado: 1–n eligen, flechas mueven el foco, Enter comprueba / pasa a la siguiente.
//  - props: item ({ oracion, opciones, correcta, explicacion }), options (opciones ya barajadas),
//           mode ('choice' | 'type'), character ({ value }), paused, timedOut
//  - emits: answer(isCorrect), next
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { Check, X, ArrowRight, Volume2, Lightbulb } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { useAudio } from '@/composables/useAudio'
import { moveFocus, isNavFocused } from '@/lib/focusNav'
import { splitBlank, fillBlank } from '@/data/excercices'

const props = defineProps({
  item: { type: Object, required: true },
  options: { type: Array, required: true },
  mode: { type: String, default: 'choice' },
  character: { type: Object, required: true },
  paused: { type: Boolean, default: false },
  timedOut: { type: Boolean, default: false },
})

const emit = defineEmits(['answer', 'next'])

const { t } = useI18n()
const { playAudio, isSpeaking, stopAllAudio } = useAudio()
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1]
const AUTO_NEXT_MS = 1100

const cardRef = ref(null)
const nextRef = ref(null)
const inputRef = ref(null)
// Lo que respondió el usuario (texto de la opción o lo escrito); null = aún nada
const given = ref(null)
const typed = ref('')
const gaveUp = ref(false)

const choice = computed(() => props.mode !== 'type')
const parts = computed(() => splitBlank(props.item.oracion))
const resolved = computed(() => given.value !== null || gaveUp.value || props.timedOut)
const right = computed(() => given.value !== null && isRight(given.value))

// Al escribir: se ignoran espacios y el ancho de los caracteres (ＡＢ = AB)
const normalize = (s) => String(s ?? '').normalize('NFKC').replace(/\s+/g, '')
const isRight = (answer) => normalize(answer) === normalize(props.item.correcta)

let autoNext = null
watch(
  () => props.item,
  async () => {
    given.value = null
    typed.value = ''
    gaveUp.value = false
    clearTimeout(autoNext)
    if (!choice.value) {
      await nextTick()
      inputRef.value?.focus()
    }
  },
  { immediate: true },
)

function resolve(answer) {
  if (resolved.value || props.paused) return
  given.value = answer
  const ok = isRight(answer)
  emit('answer', ok)
  if (ok) autoNext = setTimeout(() => emit('next'), AUTO_NEXT_MS)
  else focusNext()
}

function submitTyped() {
  if (resolved.value) return next()
  if (!normalize(typed.value)) return
  resolve(typed.value.trim())
}

// "No lo sé": cuenta como fallada y enseña la respuesta y la explicación
function giveUp() {
  if (resolved.value || props.paused) return
  gaveUp.value = true
  emit('answer', false)
  focusNext()
}

function focusNext() {
  requestAnimationFrame(() => nextRef.value?.focus())
}

watch(
  () => props.timedOut,
  (v) => v && focusNext(),
)

function next() {
  clearTimeout(autoNext)
  emit('next')
}

// Audio a petición: antes de responder no delata la respuesta
function speak() {
  if (props.paused) return
  stopAllAudio()
  playAudio(fillBlank(props.item.oracion, resolved.value ? props.item.correcta : '、'), props.character.value)
}

function optionState(opt) {
  if (!resolved.value) return 'idle'
  if (opt === props.item.correcta) return 'right'
  if (opt === given.value) return 'wrong'
  return 'dim'
}

const stateClass = {
  idle: 'bg-card text-foreground shadow-[inset_0_-3px_0_rgb(22_35_74/0.1),0_4px_12px_-6px_rgb(22_35_74/0.35)] hover:bg-primary/6 active:translate-y-0.5 active:shadow-[inset_0_-1px_0_rgb(22_35_74/0.1)]',
  right: 'bg-[#178a5f] text-white shadow-[inset_0_-3px_0_rgb(0_80_50/0.3),0_6px_16px_-6px_rgb(20_140_100/0.6)]',
  wrong: 'bg-[#d93a3f] text-white shadow-[inset_0_-3px_0_rgb(110_0_10/0.3)]',
  dim: 'bg-card/70 text-muted-foreground',
}

function animateFor(opt) {
  const s = optionState(opt)
  if (s === 'right') return { scale: [1, 1.035, 1], x: 0 }
  if (s === 'wrong') return { x: [0, -7, 6, -4, 2, 0], scale: 1 }
  return { scale: 1, x: 0 }
}

let ctrlAlone = false
function handleKeyDown(e) {
  if (e.isComposing || e.keyCode === 229 || props.paused) return
  if (e.key === 'Control') {
    if (!e.repeat) ctrlAlone = true
    return
  }
  ctrlAlone = false
  const typing = document.activeElement === inputRef.value
  const n = Number(e.key)
  if (choice.value && n >= 1 && n <= props.options.length && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault()
    resolve(props.options[n - 1])
    return
  }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || (!typing && (e.key === 'ArrowLeft' || e.key === 'ArrowRight'))) {
    e.preventDefault()
    moveFocus(cardRef.value, e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1)
    return
  }
  if (e.key === 'Enter' && resolved.value && !right.value && (typing || !isNavFocused(cardRef.value))) {
    e.preventDefault()
    next()
  }
}
function handleKeyUp(e) {
  if (e.key === 'Control' && ctrlAlone) speak()
  ctrlAlone = false
}

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
  document.addEventListener('keyup', handleKeyUp)
})
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('keyup', handleKeyUp)
  clearTimeout(autoNext)
})
</script>

<template>
  <div ref="cardRef" class="flex w-full flex-1 flex-col gap-3">
    <!-- La oración ocupa el espacio libre; las respuestas quedan abajo, al alcance del pulgar -->
    <div class="panel relative flex flex-1 flex-col justify-center gap-4 px-5 pt-12 pb-6">
      <button
        type="button"
        data-nav
        :class="[
          'absolute top-1.5 left-1.5 grid size-11 place-items-center rounded-full text-primary outline-none transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring',
          isSpeaking && 'bg-primary/12',
        ]"
        :aria-label="t('exercises.card.playAudio')"
        @click="speak"
      >
        <Volume2 class="size-5" :stroke-width="2.5" aria-hidden="true" />
      </button>

      <p lang="ja" class="japanese-text text-[1.375rem] leading-[2.1] font-bold whitespace-pre-line text-pretty">
        <template v-for="(part, i) in parts" :key="i">
          <template v-if="part.text">{{ part.text }}</template>
          <!-- El hueco: vacío mientras se responde; luego, la correcta (y la tuya tachada si fallaste) -->
          <span
            v-else
            :class="[
              'mx-0.5 inline-flex min-w-[3.5em] items-baseline justify-center gap-1.5 rounded-lg border-b-[3px] px-1.5 align-baseline leading-[1.5] transition-colors',
              !resolved
                ? 'border-primary/60 bg-primary/8 text-transparent'
                : right
                  ? 'border-[#178a5f] bg-[#178a5f]/12 text-[#178a5f]'
                  : 'border-[#d93a3f] bg-[#d93a3f]/10 text-foreground',
            ]"
            :aria-label="resolved ? undefined : t('exercises.card.blank')"
          >
            <template v-if="resolved">
              <s v-if="given !== null && !right" class="text-[0.75em] text-[#d93a3f] decoration-2">{{ given }}</s>
              <span>{{ item.correcta }}</span>
            </template>
            <template v-else>＿</template>
          </span>
        </template>
      </p>

    </div>

    <!-- Elegir: las opciones del ejercicio -->
    <ul
      v-if="choice"
      :class="['grid grid-cols-1 gap-2.5', options.length === 2 ? 'min-[360px]:grid-cols-2' : '']"
      :aria-label="t('study.choice.label')"
    >
      <li v-for="(opt, i) in options" :key="opt" class="flex">
        <motion.button
          type="button"
          data-nav
          :disabled="resolved && optionState(opt) === 'dim'"
          :aria-label="`${t('study.choice.option', { n: i + 1 })}: ${opt}`"
          :class="[
            'relative flex min-h-[4.25rem] w-full items-center justify-center rounded-[1.125rem] px-3 py-2 text-center outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default',
            stateClass[optionState(opt)],
          ]"
          :animate="animateFor(opt)"
          :transition="{ duration: 0.45, ease: EASE_OUT_EXPO }"
          @click="resolve(opt)"
        >
          <span lang="ja" class="text-xl leading-snug font-extrabold break-words">{{ opt }}</span>
          <span
            v-if="optionState(opt) === 'right' || optionState(opt) === 'wrong'"
            class="absolute -top-2 -right-1.5 grid size-7 place-items-center rounded-full bg-white shadow-md"
            aria-hidden="true"
          >
            <Check v-if="optionState(opt) === 'right'" class="size-4 text-[#1f9a6f]" :stroke-width="3.5" />
            <X v-else class="size-4 text-destructive" :stroke-width="3.5" />
          </span>
        </motion.button>
      </li>
    </ul>

    <!-- Escribir: un intento; "No lo sé" enseña la respuesta -->
    <form v-else-if="!resolved" class="flex flex-col gap-2.5" @submit.prevent="submitTyped">
      <input
        ref="inputRef"
        v-model="typed"
        data-nav
        type="text"
        lang="ja"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        :placeholder="t('exercises.card.placeholder')"
        :aria-label="t('exercises.card.placeholder')"
        class="h-14 w-full rounded-2xl border-2 border-input bg-card px-4 text-center text-xl font-bold outline-none transition-colors placeholder:text-base placeholder:font-medium placeholder:text-muted-foreground focus-visible:border-ring"
      />
      <div class="flex gap-2">
        <button
          type="submit"
          data-nav
          class="ribbon ribbon-sky flex-1 px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          :disabled="!typed.trim()"
        >
          {{ t('study.card.check') }}
        </button>
        <button
          type="button"
          data-nav
          class="min-h-[3.25rem] flex-1 rounded-full border-2 border-primary/30 bg-card px-3 font-extrabold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
          @click="giveUp"
        >
          {{ t('exercises.card.dontKnow') }}
        </button>
      </div>
    </form>

    <!-- Tras un fallo: la explicación y "Siguiente". Tras un acierto se avanza sola -->
    <div class="min-h-[3.25rem]" aria-live="polite">
      <AnimatePresence>
        <motion.div
          v-if="resolved"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.4, ease: EASE_OUT_EXPO }"
          class="flex flex-col gap-2.5"
        >
          <p v-if="right" class="flex items-center justify-center gap-2 py-3 font-extrabold text-[#178a5f]">
            <Check class="size-5" :stroke-width="3" aria-hidden="true" />
            {{ t('study.choice.correct') }}
          </p>
          <template v-else>
            <div class="panel flex gap-3 px-4 py-3">
              <Lightbulb class="mt-0.5 size-5 shrink-0 text-[#d99a00]" :stroke-width="2.5" aria-hidden="true" />
              <div class="flex min-w-0 flex-col gap-1">
                <p class="text-xs font-extrabold text-muted-foreground">
                  <template v-if="timedOut && given === null && !gaveUp">{{ t('exercises.card.timeout') }}</template>
                  <template v-else>{{ t('exercises.card.explanation') }}</template>
                  ·
                  <span lang="ja" class="text-foreground">{{ item.correcta }}</span>
                </p>
                <p class="text-[0.9375rem] leading-snug font-bold text-pretty">{{ item.explicacion }}</p>
              </div>
            </div>
            <button
              ref="nextRef"
              type="button"
              data-nav
              class="ribbon w-full justify-center px-5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              @click="next"
            >
              {{ t('study.card.next') }}
              <ArrowRight class="size-5" :stroke-width="2.75" aria-hidden="true" />
            </button>
          </template>
        </motion.div>
      </AnimatePresence>
    </div>
  </div>
</template>
