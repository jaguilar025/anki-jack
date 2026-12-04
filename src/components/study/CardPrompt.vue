<script setup>
// Lo que pregunta la tarjeta: audio, japonés (kanji y/o kana; con los dos, el kanji lleva su
// furigana encima con <ruby>, que se puede ocultar) y traducción, según `config.show`. Compartido por el modo de escribir y el
// de elegir. Ctrl solo (pulsado y soltado sin otra tecla) reproduce el audio.
//  - props: word, config ({ show, autoPlay }), character ({ value }), paused
//  - expone: playAudio()
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Volume2 } from '@lucide/vue'
import { useAudio, waitForVoice } from '@/composables/useAudio'

const props = defineProps({
  word: { type: Object, required: true },
  config: { type: Object, required: true },
  character: { type: Object, required: true },
  paused: { type: Boolean, default: false },
})

const { t } = useI18n()
const { playAudio, isSpeaking } = useAudio()
// Furigana encima del kanji: oculto por defecto (se recuerda entre tarjetas de la sesión)
const showRuby = ref(false)

const has = (key) => props.config.show.includes(key)
// Palabras solo en kana (メンバー): la lectura es la misma, no hay nada que poner encima
const kanaOnly = () => props.word.japanese_basic === props.word.japanese_advance
// Kanji y furigana: ruby de palabra entera (la lectura sobre el kanji) con su interruptor
const withRuby = () => has('kanji') && has('furigana') && !kanaOnly()
const japaneseText = () => (has('kanji') ? props.word.japanese_advance : props.word.japanese_basic)

async function handlePlayAudio() {
  await playAudio(props.word.japanese_basic, props.character.value)
}

// Audio automático al cargar cada tarjeta
watch(
  () => props.word,
  (word) => {
    if (!word || !props.config.autoPlay || !has('audio') || props.paused) return
    // Si aún suena la voz del resultado anterior, se deja terminar y luego se lee la tarjeta
    waitForVoice().then(() => {
      if (props.word === word && !props.paused) handlePlayAudio()
    })
  },
  { immediate: true },
)

let ctrlAlone = false
function onKeyDown(e) {
  if (e.key === 'Control') {
    if (!e.repeat) ctrlAlone = true
    return
  }
  ctrlAlone = false
}
function onKeyUp(e) {
  if (e.key === 'Control' && ctrlAlone && has('audio') && !props.paused) handlePlayAudio()
  ctrlAlone = false
}
function resetCtrl() {
  ctrlAlone = false
}

onMounted(() => {
  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', resetCtrl)
})
onUnmounted(() => {
  document.removeEventListener('keydown', onKeyDown)
  document.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('blur', resetCtrl)
})

defineExpose({ playAudio: handlePlayAudio })
</script>

<template>
  <div class="flex flex-col items-center gap-3 text-center">
    <button
      v-if="has('audio')"
      type="button"
      data-nav
      class="ribbon ribbon-sky size-16 min-h-0 rounded-full p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      :aria-label="t('study.card.playAudio')"
      :title="t('study.card.playAudio')"
      @click="handlePlayAudio"
    >
      <Volume2 :class="['size-8', isSpeaking ? 'animate-pulse' : '']" :stroke-width="2.25" />
    </button>

    <template v-if="has('kanji') || has('furigana')">
      <p lang="ja" class="japanese-text text-[2.75rem] leading-tight font-medium text-balance break-keep">
        <ruby v-if="withRuby()" class="[ruby-position:over]">{{ word.japanese_advance }}<rp>(</rp><rt
            :class="[
              'text-[0.4em] leading-none font-normal text-muted-foreground transition-opacity duration-200',
              showRuby ? '' : 'opacity-0',
            ]"
            :aria-hidden="showRuby ? undefined : 'true'"
          >{{ word.japanese_basic }}</rt><rp>)</rp></ruby>
        <template v-else>{{ japaneseText() }}</template>
      </p>
      <button
        v-if="withRuby()"
        type="button"
        role="switch"
        data-nav
        :aria-checked="showRuby"
        class="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        @click="showRuby = !showRuby"
      >
        <span
          :class="['relative h-6 w-10 rounded-full transition-colors', showRuby ? 'bg-primary' : 'bg-input']"
          aria-hidden="true"
        >
          <span
            :class="[
              'absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-200',
              showRuby ? 'translate-x-4' : '',
            ]"
          />
        </span>
        {{ t('study.card.furigana') }}
      </button>
    </template>

    <p v-if="has('english')" class="text-xl font-extrabold text-balance">{{ word.spanish ?? word.english }}</p>
  </div>
</template>
