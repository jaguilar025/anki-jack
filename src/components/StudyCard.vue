<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { Check, SkipForward } from '@lucide/vue'
import CardPrompt from '@/components/study/CardPrompt.vue'
import { moveFocus, isNavFocused } from '@/lib/focusNav'
import { useI18n } from 'vue-i18n'

/**
 * Tarjeta del modo "escribir".
 * word: { japanese_basic, japanese_advance, spanish?, english? }
 * config: { show: ('audio'|'kanji'|'furigana'|'english')[], answer: 'japanese'|'english', autoPlay?: boolean }
 * character: { value } (id del estilo de voz)
 * paused: con la sesión en pausa no se atienden teclas
 */
const props = defineProps({
  word: { type: Object, required: true },
  config: { type: Object, required: true },
  showResult: { type: Boolean, required: true },
  isCorrect: { type: Boolean, default: null },
  character: { type: Object, required: true },
  paused: { type: Boolean, default: false },
})

const emit = defineEmits(['answer', 'see-answer', 'skip', 'next'])

const { t } = useI18n()
const answer = ref('')
const inputRef = ref(null)
const cardRef = ref(null)
const showAnswer = ref(false)
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1]

const answerInJapanese = () => props.config.answer === 'japanese'

watch(
  () => [props.word, props.showResult],
  async () => {
    // Enfoca el input al mostrar la tarjeta y reinicia la respuesta al pasar a la siguiente palabra
    if (!props.showResult) {
      answer.value = ''
      showAnswer.value = false
      await nextTick()
      inputRef.value?.focus()
    }
  },
  { immediate: true },
)

function validateAnswer(answerText, correctWord) {
  // Normaliza ambas cadenas: elimina acentos/símbolos y convierte a minúsculas
  const normalize = (str) =>
    str
      .normalize('NFD') // Separa caracteres y diacríticos (ej. "é" -> "e" + ´)
      .replace(/[̀-ͯ]/g, '') // Elimina diacríticos
      .toLowerCase()
      .trim()

  const normalizedAnswer = normalize(answerText)
  const normalizedCorrect = normalize(correctWord)

  // Valida que:
  // 1. El answer no esté vacío.
  // 2. Si el correctWord tiene más de 3 caracteres, el answer debe tener al menos 3.
  // 3. El normalizedCorrect incluya normalizedAnswer.
  return (
    normalizedAnswer !== '' &&
    (normalizedCorrect.length <= 3 || normalizedAnswer.length >= 3) &&
    normalizedCorrect.includes(normalizedAnswer)
  )
}

function handleSubmit() {
  if (props.paused) return
  if (props.showResult && (showAnswer.value || props.isCorrect)) {
    emit('next')
    return
  }

  let isAnswerCorrect

  if (answerInJapanese()) {
    // Se valida contra el japonés (kanji/kana)
    isAnswerCorrect =
      answer.value.trim().toLowerCase() === props.word.japanese_advance.toLowerCase() ||
      answer.value.trim().toLowerCase() === props.word.japanese_basic.toLowerCase()
  } else {
    // Se valida contra la traducción (español/inglés)
    isAnswerCorrect = validateAnswer(answer.value, props.word.spanish ?? props.word.english ?? '')
  }

  emit('answer', isAnswerCorrect)
}

const cardEl = () => cardRef.value
const inputEl = () => inputRef.value

function handleKeyDown(e) {
  // No interceptar teclas mientras el IME está componiendo (escritura en japonés).
  if (e.isComposing || e.keyCode === 229 || props.paused) return

  // Arriba/abajo: mover el foco entre las opciones de la tarjeta.
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault()
    moveFocus(cardEl(), e.key === 'ArrowDown' ? 1 : -1)
    return
  }

  // Izquierda/derecha: también navegan, salvo en el input (ahí mueven el cursor).
  if (
    (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
    document.activeElement !== inputEl() &&
    isNavFocused(cardEl())
  ) {
    e.preventDefault()
    moveFocus(cardEl(), e.key === 'ArrowRight' ? 1 : -1)
    return
  }

  if (e.key === 'Enter') {
    // Si el foco está en un botón o switch de la tarjeta, Enter lo activa de forma nativa.
    if (document.activeElement !== inputEl() && isNavFocused(cardEl())) return

    e.preventDefault()

    // Si estamos en la etapa del "Siguiente", emite next
    if (props.showResult && (props.isCorrect || showAnswer.value)) {
      emit('next')
    } else {
      // Si aún no se mostró el resultado, comprobar la respuesta
      handleSubmit()
    }
  }
}

onMounted(() => document.addEventListener('keydown', handleKeyDown))
onUnmounted(() => document.removeEventListener('keydown', handleKeyDown))

function handleShowAnswer() {
  showAnswer.value = true
  emit('see-answer')
}
</script>

<template>
  <div ref="cardRef" class="panel relative w-full px-5 pt-5 pb-5">
    <form class="flex flex-col gap-5" @submit.prevent="handleSubmit">
      <!-- Saltar: marca la pregunta como fallada y avanza -->
      <button
        v-if="!(showResult && (isCorrect || showAnswer))"
        type="button"
        data-nav
        class="absolute top-1.5 right-1.5 flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        @click="emit('skip')"
      >
        {{ t('study.card.skip') }}
        <SkipForward class="size-4" :stroke-width="2.5" aria-hidden="true" />
      </button>

      <CardPrompt class="pt-6" :word="word" :config="config" :character="character" :paused="paused" />

      <!-- Borde rojo cuando la respuesta es incorrecta; sigue habilitado para volver a intentarlo -->
      <input
        ref="inputRef"
        v-model="answer"
        data-nav
        type="text"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        :lang="answerInJapanese() ? 'ja' : undefined"
        :placeholder="t('study.card.placeholder')"
        :aria-invalid="showResult && !isCorrect && !showAnswer ? 'true' : undefined"
        :class="[
          'h-12 w-full rounded-2xl border-2 bg-card px-4 text-center text-lg font-bold outline-none transition-colors placeholder:font-medium placeholder:text-muted-foreground focus-visible:border-ring disabled:opacity-70',
          showResult && !isCorrect && !showAnswer ? 'border-destructive' : 'border-input',
        ]"
        :disabled="showResult && (isCorrect || showAnswer)"
      />

      <AnimatePresence>
        <motion.div
          v-if="showResult && (isCorrect || showAnswer)"
          :initial="{ opacity: 0, y: 8 }"
          :animate="{ opacity: 1, y: 0 }"
          :exit="{ opacity: 0 }"
          :transition="{ duration: 0.45, ease: EASE_OUT_EXPO }"
          class="flex flex-col items-center gap-1 text-center"
          aria-live="polite"
        >
          <span
            v-if="isCorrect"
            class="mb-1 grid size-10 place-items-center rounded-full bg-[#178a5f] text-white"
            :aria-label="t('study.choice.correct')"
          >
            <Check class="size-6" :stroke-width="3" />
          </span>
          <p lang="ja" class="japanese-text text-xl font-bold">
            {{ word.japanese_advance }}
            <span v-if="word.japanese_advance !== word.japanese_basic" class="ml-1 text-muted-foreground">
              ({{ word.japanese_basic }})
            </span>
          </p>
          <p class="text-sm font-bold text-muted-foreground">{{ word.spanish ?? word.english }}</p>
        </motion.div>
      </AnimatePresence>

      <div class="flex gap-2">
        <template v-if="showResult && !isCorrect && !showAnswer">
          <button type="submit" data-nav class="ribbon ribbon-sky flex-1 px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            {{ t('study.card.check') }}
          </button>
          <button
            type="button"
            data-nav
            class="min-h-[3.25rem] flex-1 rounded-full border-2 border-primary/30 bg-card px-3 font-extrabold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
            @click="handleShowAnswer"
          >
            {{ t('study.card.showAnswer') }}
          </button>
        </template>
        <button
          v-else
          type="submit"
          data-nav
          :class="[
            'ribbon w-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            showResult ? '' : 'ribbon-sky',
          ]"
        >
          {{ showResult ? t('study.card.next') : t('study.card.check') }}
        </button>
      </div>
    </form>
  </div>
</template>
