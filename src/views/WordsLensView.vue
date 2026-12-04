<script setup>
// Lens · Palabras: se escanea la foto y aparece "Listo"; al tocar el texto se remarca la palabra
// completa (agrupada con kuromoji en el servidor) en un recuadro con su lectura (furigana) y
// acciones: escuchar, traducir (significado en el contexto de su oración) y copiar.
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import { Check, Copy, Languages, Loader2, Volume2, ZoomIn, ZoomOut } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import ImagePicker from '@/components/lens/ImagePicker.vue'
import LensToolVisual from '@/components/lens/LensToolVisual.vue'
import WordsOverlay from '@/components/lens/WordsOverlay.vue'
import { useLensScan } from '@/composables/useLensScan'
import { useCopy } from '@/composables/useCopy'
import { useAudio } from '@/composables/useAudio'
import { useLensStore } from '@/stores/lens'
import { useVoiceStore } from '@/stores/voice'
import { Characters } from '@/data/voicevox-characters'

const { t, locale } = useI18n()
const lens = useLensStore()
const voiceStore = useVoiceStore()
const { copied, copy } = useCopy()
const { playAudio, isSpeaking } = useAudio()
const { imageUrl, data, status, errorKey, errorDetail, scan } = useLensScan()

const ZOOMS = [1, 1.5, 2, 3]
const zoomIndex = ref(0)

// --- Palabra seleccionada ---
const selected = ref(null) // { li, wi }
const line = computed(() => (selected.value ? data.value?.lines[selected.value.li] : null))
const word = computed(() => line.value?.words[selected.value.wi] ?? null)

// --- Traducción (significado en el contexto de la oración); se guarda por palabra+oración ---
const translations = ref({})
const translating = ref(false)
const translationKey = computed(() => (word.value ? `${word.value.text}|${line.value.text}` : ''))
const translation = computed(() => translations.value[translationKey.value])

async function translate() {
  if (!word.value || translation.value || translating.value) return
  const key = translationKey.value
  translating.value = true
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: word.value.text, context: line.value.text, to: ['es', 'zh'].includes(locale.value) ? locale.value : 'en' }),
    })
    if (!res.ok) throw new Error(`Error ${res.status}`)
    translations.value = { ...translations.value, [key]: (await res.json()).translation }
  } catch (err) {
    console.error('Error al traducir la palabra:', err)
    toast.error(t('lens.words.translateError'))
  } finally {
    translating.value = false
  }
}

// --- Escuchar con la voz del personaje elegido ---
const speaker = computed(() => String(voiceStore.character?.id_style_default ?? Characters[0].styles[0].id))
function listen() {
  if (word.value) playAudio(word.value.text, speaker.value).catch((err) => console.error(err))
}

async function process(file) {
  zoomIndex.value = 0
  selected.value = null
  if (await scan(file)) toast.success(t('lens.words.ready'))
}

onMounted(() => {
  const file = lens.take()
  if (file) process(file)
})

/** カタカナ → ひらがな (para no repetir la lectura cuando la palabra ya está en kana) */
const toHiragana = (s) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

const action =
  'flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[0.6875rem] font-bold transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50'
const iconButton =
  'flex size-11 items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35'
</script>

<template>
  <div class="bg-sky-world min-h-dvh pb-[max(2rem,env(safe-area-inset-bottom))]">
    <AppHeader :title="t('lens.tools.words.title')" :subtitle="t('lens.tools.words.task')" back="/lens" />

    <main class="mx-auto max-w-3xl space-y-3 px-2 sm:px-3">
      <section v-if="status === 'idle'" class="panel space-y-4 p-4">
        <LensToolVisual tool="words" large />
        <p class="text-sm leading-snug text-pretty">{{ t('lens.tools.words.description') }}</p>
        <ImagePicker :tool="t('lens.tools.words.title')" @pick="process" />
      </section>

      <template v-else>
        <div
          v-if="status === 'ready'"
          class="panel sticky z-20 flex items-center gap-3 py-1 pr-1.5 pl-4 text-sm font-bold"
          :style="{ top: 'calc(max(0.75rem, env(safe-area-inset-top)) + 4rem)' }"
        >
          <span>{{ t('lens.words.hint') }}</span>
          <div class="ml-auto flex items-center">
            <button type="button" :aria-label="t('lens.zoomOut')" :disabled="zoomIndex === 0" :class="iconButton" @click="zoomIndex--">
              <ZoomOut class="size-5" />
            </button>
            <span class="w-8 text-center tabular-nums">{{ ZOOMS[zoomIndex] }}×</span>
            <button
              type="button"
              :aria-label="t('lens.zoomIn')"
              :disabled="zoomIndex === ZOOMS.length - 1"
              :class="iconButton"
              @click="zoomIndex++"
            >
              <ZoomIn class="size-5" />
            </button>
          </div>
        </div>

        <div class="panel relative p-1.5">
          <div class="overflow-auto rounded-2xl">
            <div :style="{ width: `${ZOOMS[zoomIndex] * 100}%` }" class="mx-auto max-w-none">
              <WordsOverlay
                v-if="status === 'ready'"
                :src="imageUrl"
                :data="data"
                :selected="selected"
                @select="selected = $event"
              >
                <template #actions>
                  <div v-if="word" class="space-y-2">
                    <div lang="ja">
                      <!-- Lectura (furigana) siempre visible, solo si la palabra tiene kanji -->
                      <p v-if="word.reading !== toHiragana(word.text)" class="japanese-text text-sm text-muted-foreground">
                        {{ word.reading }}
                      </p>
                      <p class="japanese-text text-2xl leading-tight font-semibold">{{ word.text }}</p>
                      <p v-if="word.base && word.base !== word.text" class="japanese-text text-xs text-muted-foreground">
                        <span :lang="locale">{{ t('lens.words.dictionary') }}</span>: {{ word.base }}
                      </p>
                    </div>
                    <p v-if="translation" class="text-sm">{{ translation }}</p>
                    <p v-else-if="translating" class="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Loader2 class="size-3.5 animate-spin" /> {{ t('lens.words.translating') }}
                    </p>
                    <div class="flex gap-1 border-t border-border pt-2">
                      <button type="button" :class="action" @click="listen">
                        <Volume2 :class="['size-5', isSpeaking && 'animate-pulse text-primary']" /> {{ t('lens.words.listen') }}
                      </button>
                      <button type="button" :class="action" :disabled="translating || Boolean(translation)" @click="translate">
                        <Languages class="size-5" /> {{ t('lens.words.translate') }}
                      </button>
                      <button type="button" :class="action" @click="copy(word.text)">
                        <Check v-if="copied" class="size-5 text-primary" />
                        <Copy v-else class="size-5" />
                        {{ copied ? t('lens.copied') : t('lens.words.copy') }}
                      </button>
                    </div>
                  </div>
                </template>
              </WordsOverlay>
              <img v-else-if="imageUrl" :src="imageUrl" alt="" class="block w-full opacity-60" />
            </div>
          </div>

          <div v-if="status === 'processing'" class="absolute inset-0 flex items-center justify-center">
            <p class="panel flex items-center gap-2 px-4 py-2.5 text-sm font-bold" role="status">
              <Loader2 class="size-4 animate-spin text-primary" /> {{ t('lens.processing') }}
            </p>
          </div>
        </div>

        <div v-if="status === 'error'" role="alert">
          <CompanionBubble ja="うまく読めなかった…" :sub="t(errorKey)" tail="none" />
          <p v-if="errorDetail" class="mt-1.5 px-2 text-xs text-muted-foreground">{{ errorDetail }}</p>
        </div>

        <section v-if="status !== 'processing'" class="panel p-3">
          <ImagePicker :tool="t('lens.tools.words.title')" compact @pick="process" />
        </section>
      </template>
    </main>
  </div>
</template>
