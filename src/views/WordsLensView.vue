<script setup>
// Lens · Palabras: se escanea la foto y aparece "Listo"; al tocar el texto se remarca la palabra
// completa (agrupada con kuromoji en el servidor) en un recuadro con su lectura (furigana) y
// acciones: escuchar, traducir (significado en el contexto de su oración) y copiar.
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'
import { ArrowLeft, Check, Copy, Languages, Loader2, Volume2, ZoomIn, ZoomOut } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import ImagePicker from '@/components/lens/ImagePicker.vue'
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
      body: JSON.stringify({ text: word.value.text, context: line.value.text, to: locale.value === 'es' ? 'es' : 'en' }),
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
  'flex flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[11px] transition-colors hover:bg-muted disabled:opacity-50'
</script>

<template>
  <div class="min-h-screen bg-black pb-10 text-white">
    <div class="flex items-center justify-between gap-2 p-2">
      <RouterLink to="/lens">
        <Button variant="ghost" size="sm" class="text-white hover:bg-white/20">
          <ArrowLeft class="mr-2 h-4 w-4" /> Kanji Lens
        </Button>
      </RouterLink>
      <h1 class="font-semibold">{{ t('lens.tools.words.title') }}</h1>
      <span class="w-20" />
    </div>

    <div v-if="status === 'idle'" class="mx-auto mt-10 max-w-md space-y-4 px-4 text-center">
      <p class="text-sm text-white/70">{{ t('lens.tools.words.description') }}</p>
      <ImagePicker size="lg" @pick="process" />
    </div>

    <template v-else>
      <div v-if="status === 'ready'" class="sticky top-0 z-20 flex items-center gap-3 bg-black/80 px-3 py-2 text-sm backdrop-blur">
        <span class="text-white/70">{{ t('lens.words.hint') }}</span>
        <div class="ml-auto flex items-center gap-1">
          <button
            type="button"
            :title="t('lens.zoomOut')"
            :disabled="zoomIndex === 0"
            class="flex size-8 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-30"
            @click="zoomIndex--"
          >
            <ZoomOut class="size-4" />
          </button>
          <span class="w-8 text-center tabular-nums">{{ ZOOMS[zoomIndex] }}×</span>
          <button
            type="button"
            :title="t('lens.zoomIn')"
            :disabled="zoomIndex === ZOOMS.length - 1"
            class="flex size-8 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-30"
            @click="zoomIndex++"
          >
            <ZoomIn class="size-4" />
          </button>
        </div>
      </div>

      <div class="relative overflow-auto">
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
                <div>
                  <!-- Lectura (furigana) siempre visible, solo si la palabra tiene kanji -->
                  <p v-if="word.reading !== toHiragana(word.text)" class="japanese-text text-sm text-muted-foreground">
                    {{ word.reading }}
                  </p>
                  <p class="japanese-text text-2xl font-semibold leading-tight">{{ word.text }}</p>
                  <p v-if="word.base && word.base !== word.text" class="japanese-text text-xs text-muted-foreground">
                    {{ t('lens.words.dictionary') }}: {{ word.base }}
                  </p>
                </div>
                <p v-if="translation" class="text-sm">{{ translation }}</p>
                <p v-else-if="translating" class="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Loader2 class="size-3 animate-spin" /> {{ t('lens.words.translating') }}
                </p>
                <div class="flex gap-1 border-t pt-2">
                  <button type="button" :class="action" @click="listen">
                    <Volume2 :class="['size-4', isSpeaking && 'animate-pulse text-primary']" /> {{ t('lens.words.listen') }}
                  </button>
                  <button type="button" :class="action" :disabled="translating || Boolean(translation)" @click="translate">
                    <Languages class="size-4" /> {{ t('lens.words.translate') }}
                  </button>
                  <button type="button" :class="action" @click="copy(word.text)">
                    <Check v-if="copied" class="size-4 text-green-500" />
                    <Copy v-else class="size-4" />
                    {{ copied ? t('lens.copied') : t('lens.words.copy') }}
                  </button>
                </div>
              </div>
            </template>
          </WordsOverlay>
          <img v-else-if="imageUrl" :src="imageUrl" alt="" class="block w-full opacity-60" />
        </div>

        <div v-if="status === 'processing'" class="absolute inset-0 flex items-center justify-center">
          <div class="flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm">
            <Loader2 class="size-4 animate-spin" /> {{ t('lens.processing') }}
          </div>
        </div>
      </div>

      <div v-if="status === 'error'" class="mx-auto mt-4 max-w-md space-y-1 px-4 text-center">
        <p class="text-sm text-red-400">{{ t(errorKey) }}</p>
        <p v-if="errorDetail" class="text-xs text-white/50">{{ errorDetail }}</p>
      </div>

      <div v-if="status !== 'processing'" class="mx-auto mt-4 max-w-md px-4">
        <ImagePicker @pick="process" />
      </div>
    </template>
  </div>
</template>
