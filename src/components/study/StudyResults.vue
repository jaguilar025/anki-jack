<script setup>
// Pantalla de resultado de una ronda: estrellas, aciertos, EXP, subida de nivel, racha y la
// compañera (en pequeño, si su modelo está en el dispositivo) con una línea que reacciona a la
// nota. Una sola cinta: "Repasar fallidas" si las hay; si no, "Otra vez". El resto, paneles.
//  - props: correct, total, failedCount, reviewRound (0 = ronda completa),
//           reward (lo que devuelve progress.recordSession, o null en los repasos),
//           companionName
//  - emits: review, again, home
import { computed, ref, onMounted, nextTick, defineAsyncComponent } from 'vue'
import { motion } from 'motion-v'
import { useI18n } from 'vue-i18n'
import { Flame, RotateCcw, Repeat, House, Sparkles, Volume2 } from '@lucide/vue'
import ScoreDisplay from '@/components/ScoreDisplay.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import { focusFirst, moveFocus } from '@/lib/focusNav'
import { useAvatarSettingsStore } from '@/stores/avatarSettings'
import { useVoiceStore } from '@/stores/voice'
import { useAudio } from '@/composables/useAudio'
import { speakable, voiceStyleFor } from '@/lib/voiceMood'

// El escenario 3D va aparte (three.js / Live2D) y solo se carga si se va a ver
const ResultCompanion = defineAsyncComponent(() => import('@/components/study/ResultCompanion.vue'))

const props = defineProps({
  correct: { type: Number, required: true },
  total: { type: Number, required: true },
  failedCount: { type: Number, default: 0 },
  reviewRound: { type: Number, default: 0 },
  reward: { type: Object, default: null },
  companionName: { type: String, default: '' },
})

const emit = defineEmits(['review', 'again', 'home'])

const { t } = useI18n()
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1]

const avatarSettings = useAvatarSettingsStore()
// Solo si el modelo elegido ya está guardado: el resultado no lanza descargas
const showCompanion = computed(() => avatarSettings.isAvailable(avatarSettings.selectedAvatar))
const perfect = computed(() => props.total > 0 && props.correct === props.total)

const accuracy = computed(() => (props.total > 0 ? props.correct / props.total : 0))
const stars = computed(() => {
  const a = accuracy.value
  if (a >= 0.9) return 3
  if (a >= 0.7) return 2
  if (a >= 0.4) return 1
  return 0
})

// La compañera comenta el resultado: una línea en japonés (varias por nivel, se elige una al
// abrir) + el sentido del nivel en el idioma de la UI, y el ánimo con el que lo dice (voz)
const LINES = {
  perfect: ['すごい！完璧[かんぺき]だよ！', 'パーフェクト！天才[てんさい]かも！', '全問正解[ぜんもんせいかい]！やったね！'],
  great: ['すごい！その調子[ちょうし]！', 'いいね！ほとんど正解[せいかい]だよ！', 'さすが！あと一歩[いっぽ]だね！'],
  good: ['いい感[かん]じ！あと少[すこ]し！', 'がんばってるね！その調子[ちょうし]！', 'だんだん覚[おぼ]えてきたね！'],
  ok: ['がんばったね！', '少[すこ]しずつ覚[おぼ]えていこう！', 'ここからが本番[ほんばん]だよ！'],
  low: ['ドンマイ！一緒[いっしょ]に復習[ふくしゅう]しよう', '大丈夫[だいじょうぶ]、次[つぎ]はきっとできるよ', 'くやしいね…もう一回[いっかい]やってみよう'],
}
const tier = computed(() => {
  if (perfect.value) return 'perfect'
  return ['low', 'ok', 'good', 'great'][stars.value]
})
// Se elige al abrir y no cambia mientras se ve el resultado
const lineIndex = Math.floor(Math.random() * 3)
const bubble = computed(() => {
  const ja = LINES[tier.value][lineIndex % LINES[tier.value].length]
  const sub = {
    perfect: t('study.result.bubble.perfect'),
    great: t('study.result.bubble.great'),
    good: t('study.result.bubble.great'),
    ok: t('study.result.bubble.good'),
    low: t('study.result.bubble.low'),
  }[tier.value]
  const mood = { perfect: 'happy', great: 'happy', good: 'happy', ok: 'calm', low: 'sad' }[tier.value]
  return { ja, sub, mood }
})

// Escuchar la línea con la voz de la compañera, en el estilo de su ánimo si lo tiene
const voice = useVoiceStore()
const { playAudio, isSpeaking } = useAudio()
async function listenBubble() {
  const style = voiceStyleFor(voice.character, bubble.value.mood)
  try {
    await playAudio(speakable(bubble.value.ja), String(style ?? voice.voiceID))
  } catch (error) {
    console.warn('[StudyResults] No se pudo reproducir la línea:', error)
  }
}

// Título según la nota: クリア！ solo cuando de verdad se ha superado (1 estrella o más)
const title = computed(() => {
  if (props.reviewRound > 0) return { ja: '復習クリア！', sub: t('study.result.reviewClear', { n: props.reviewRound }) }
  if (perfect.value) return { ja: 'パーフェクト！', sub: t('study.result.perfect') }
  if (stars.value >= 1) return { ja: 'クリア！', sub: t('study.result.clear') }
  return { ja: 'もう一回！', sub: t('study.result.retry') }
})

const rootRef = ref(null)
onMounted(async () => {
  await nextTick()
  focusFirst(rootRef.value)
})

// Flechas entre las acciones
function onKeyDown(e) {
  const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
  if (!delta) return
  e.preventDefault()
  moveFocus(rootRef.value, delta)
}
</script>

<template>
  <div ref="rootRef" class="flex w-full flex-col gap-4" @keydown="onKeyDown">
    <motion.section
      :initial="{ opacity: 0, y: 16 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 0.6, ease: EASE_OUT_EXPO }"
      class="panel flex flex-col items-center gap-3 px-5 pt-5 pb-5 text-center"
    >
      <h2 class="flex flex-col items-center">
        <span lang="ja" class="text-[2rem] leading-tight font-extrabold text-primary">{{ title.ja }}</span>
        <span class="text-sm font-bold text-muted-foreground">{{ title.sub }}</span>
      </h2>

      <ScoreDisplay :stars="stars" />

      <p class="text-lg font-extrabold tabular-nums">{{ t('study.result.score', { correct, total }) }}</p>

      <!-- Recompensas: EXP y racha -->
      <div v-if="reward" class="flex flex-wrap items-center justify-center gap-2">
        <motion.span
          :initial="{ opacity: 0, scale: 0.7 }"
          :animate="{ opacity: 1, scale: 1 }"
          :transition="{ duration: 0.6, delay: 0.75, ease: EASE_OUT_EXPO }"
          class="inline-flex min-h-9 items-center gap-1 rounded-full bg-gold px-3.5 text-base font-extrabold text-gold-ink shadow-[inset_0_-2px_0_rgb(150_80_0/0.25)]"
          :aria-label="t('study.result.expLabel', { n: reward.xp })"
        >
          <Sparkles class="size-4" :stroke-width="2.5" aria-hidden="true" />
          {{ t('study.result.exp', { n: reward.xp }) }}
        </motion.span>
        <motion.span
          :initial="{ opacity: 0, scale: 0.7 }"
          :animate="{ opacity: 1, scale: 1 }"
          :transition="{ duration: 0.6, delay: 0.9, ease: EASE_OUT_EXPO }"
          class="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#ff8a1f]/14 px-3.5 font-extrabold"
          :title="t('study.result.streak', { n: reward.streak })"
        >
          <Flame class="size-[1.125rem] text-[#f07400]" fill="currentColor" :stroke-width="2" aria-hidden="true" />
          <span lang="ja" aria-hidden="true">{{ reward.streak }}日連続</span>
          <span class="sr-only">{{ t('study.result.streak', { n: reward.streak }) }}</span>
        </motion.span>
      </div>
      <p v-if="reward?.firstToday" class="-mt-1 text-xs font-bold text-muted-foreground">{{ t('study.result.streakToday') }}</p>
      <p v-else-if="!reward" class="text-xs font-bold text-muted-foreground text-pretty">{{ t('study.result.reviewNoExp') }}</p>

      <!-- Subida de nivel -->
      <motion.p
        v-if="reward?.leveledUp"
        :initial="{ opacity: 0, scaleX: 0.6 }"
        :animate="{ opacity: 1, scaleX: 1 }"
        :transition="{ duration: 0.7, delay: 1.05, ease: EASE_OUT_EXPO }"
        class="flex w-full flex-col items-center rounded-2xl bg-[linear-gradient(180deg,#ffe07a,var(--gold)_55%,#ffad1f)] px-4 py-2 text-gold-ink shadow-[inset_0_-3px_0_rgb(150_80_0/0.25),inset_0_2px_0_rgb(255_255_255/0.6)]"
      >
        <span lang="ja" class="text-lg leading-tight font-extrabold">レベルアップ！ Lv.{{ reward.level }}</span>
        <span class="text-xs font-bold">{{ t('study.result.levelUp', { n: reward.level }) }}</span>
      </motion.p>

      <p v-if="reviewRound > 0 && failedCount === 0" class="text-sm font-bold text-primary">{{ t('study.noFailed') }}</p>
    </motion.section>

    <motion.div
      :initial="{ opacity: 0, y: 10 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 0.6, delay: 0.5, ease: EASE_OUT_EXPO }"
      class="flex items-end gap-1 pt-2"
    >
      <!-- La compañera reacciona a la nota; el globo le sale del lado -->
      <!-- Encuadre de busto: el escenario es más alto que la ventana y se ve su mitad de arriba -->
      <div v-if="showCompanion" class="relative -my-2 -ml-3 h-40 w-28 shrink-0 overflow-hidden">
        <div class="absolute top-0 left-1/2 h-[17rem] w-48 -translate-x-1/2">
          <ResultCompanion :stars="stars" :perfect="perfect" />
        </div>
      </div>
      <CompanionBubble class="min-w-0 flex-1" :ja="bubble.ja" :sub="bubble.sub" :name="companionName" tail="none">
        <template #action>
          <button
            type="button"
            class="-mr-1.5 grid size-11 shrink-0 place-items-center rounded-full bg-primary/12 text-primary outline-none transition-colors hover:bg-primary/20 focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="t('study.result.listen')"
            :title="t('study.result.listen')"
            @click="listenBubble"
          >
            <Volume2 :class="['size-5', isSpeaking ? 'animate-pulse' : '']" :stroke-width="2.5" />
          </button>
        </template>
      </CompanionBubble>
    </motion.div>

    <div class="flex flex-col gap-2.5">
      <button
        v-if="failedCount > 0"
        type="button"
        data-nav
        class="ribbon w-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        @click="emit('review')"
      >
        <RotateCcw class="size-5" :stroke-width="2.75" aria-hidden="true" />
        {{ t('study.reviewFailed', { n: failedCount }) }}
      </button>
      <!-- Sin fallidas, "Otra vez" es la cinta; con fallidas pasa a panel junto a "Inicio" -->
      <button
        v-if="failedCount === 0"
        type="button"
        data-nav
        class="ribbon w-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        @click="emit('again')"
      >
        <Repeat class="size-5" :stroke-width="2.75" aria-hidden="true" />
        {{ t('study.again') }}
      </button>
      <div :class="failedCount > 0 ? 'grid grid-cols-2 gap-2.5' : 'contents'">
        <button
          v-if="failedCount > 0"
          type="button"
          data-nav
          class="panel flex min-h-12 w-full items-center justify-center gap-2 px-3 font-extrabold text-primary outline-none active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
          @click="emit('again')"
        >
          <Repeat class="size-5 shrink-0" :stroke-width="2.5" aria-hidden="true" />
          {{ t('study.again') }}
        </button>
        <button
          type="button"
          data-nav
          class="panel flex min-h-12 w-full items-center justify-center gap-2 px-3 font-extrabold text-primary outline-none active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
          @click="emit('home')"
        >
          <House class="size-5 shrink-0" :stroke-width="2.5" aria-hidden="true" />
          {{ t('study.backHome') }}
        </button>
      </div>
    </div>
  </div>
</template>
