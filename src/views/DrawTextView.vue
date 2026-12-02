<script setup>
// Escribe texto a mano: lienzo ancho para frases en japonés. Al pulsar "Reconocer" se envían los
// trazos al reconocedor (Google, sin IA) y se muestra el texto detectado, con alternativas, botón
// de copiar y traducción opcional (IA sin razonamiento, /api/translate).
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocalStorage } from '@vueuse/core'
import { ArrowLeft, Check, Copy, Languages, Loader2, ScanText, Type } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import DrawingCanvas from '@/components/DrawingCanvas.vue'
import { recognizeText } from '@/lib/handwriting'
import { useCopy } from '@/composables/useCopy'

const { t, locale } = useI18n()
const { copied, copy } = useCopy()

// Proporción del lienzo: cambia con la pantalla (4:3 en móvil, 2:1 en grande), se lee al reconocer
const canvas = ref(null)

// Grosor del trazo (solo en esta vista); se recuerda entre sesiones
const STROKE_SIZES = { thin: 0.6, medium: 1, thick: 1.5 }
const strokeSize = useLocalStorage('handwrite-stroke-size', 'medium')
const strokeScale = computed(() => STROKE_SIZES[strokeSize.value] ?? 1)

const strokes = ref([])
const recognizing = ref(false)
const candidates = ref([])
const selected = ref('')
const translation = ref('')
const translating = ref(false)
/** Clave i18n del error mostrado (se traduce en la plantilla para seguir el idioma) */
const error = ref('')

const alternatives = computed(() => candidates.value.filter((c) => c !== selected.value))

function onStrokes(next) {
  strokes.value = next
  // Lienzo limpio: empezar de cero
  if (!next.length) {
    candidates.value = []
    selected.value = ''
    translation.value = ''
    error.value = ''
  }
}

async function recognize() {
  if (!strokes.value.length || recognizing.value) return
  recognizing.value = true
  error.value = ''
  translation.value = ''
  try {
    candidates.value = await recognizeText(strokes.value, { aspect: canvas.value?.getAspect() ?? 2 })
    selected.value = candidates.value[0] ?? ''
    if (!selected.value) error.value = 'kanji.text.noResult'
  } catch (err) {
    console.error('Error al reconocer el texto:', err)
    error.value = 'kanji.text.recognizeError'
  } finally {
    recognizing.value = false
  }
}

function choose(text) {
  selected.value = text
  translation.value = ''
}

async function translate() {
  if (!selected.value || translating.value) return
  translating.value = true
  error.value = ''
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Interfaz en japonés → traducción al inglés
      body: JSON.stringify({ text: selected.value, to: locale.value === 'es' ? 'es' : 'en' }),
    })
    if (!res.ok) throw new Error(`Error ${res.status}`)
    translation.value = (await res.json()).translation
  } catch (err) {
    console.error('Error al traducir:', err)
    error.value = 'kanji.text.translateError'
  } finally {
    translating.value = false
  }
}
</script>

<template>
  <!-- En móvil sin márgenes ni marco de tarjeta: el lienzo usa casi todo el ancho -->
  <div class="min-h-screen bg-black flex flex-col items-center pb-10 sm:p-2">
    <div class="w-full mb-2 sm:mb-4">
      <RouterLink to="/main">
        <Button variant="ghost" size="sm" class="text-white hover:bg-white/20">
          <ArrowLeft class="mr-2 h-4 w-4" />
          {{ t('common.home') }}
        </Button>
      </RouterLink>
    </div>

    <Card class="w-full max-w-3xl max-sm:gap-3 max-sm:rounded-none max-sm:border-x-0 max-sm:py-4">
      <CardHeader class="text-center pb-2 max-sm:px-3">
        <CardTitle class="flex items-center justify-center gap-2 text-lg">
          <Type class="h-5 w-5" />
          {{ t('kanji.text.title') }}
        </CardTitle>
        <p class="text-xs text-muted-foreground">{{ t('kanji.text.hint') }}</p>
      </CardHeader>

      <CardContent class="flex flex-col items-center gap-4 px-1.5 sm:px-6">
        <DrawingCanvas ref="canvas" wide :stroke-scale="strokeScale" :disabled="recognizing" @strokes-change="onStrokes" />

        <!-- Grosor del trazo + Reconocer (debajo del lienzo; en móvil el botón ocupa todo el ancho) -->
        <div class="flex w-full max-w-[720px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-1.5 text-xs">
            <span class="mr-1 text-muted-foreground">{{ t('kanji.text.stroke') }}</span>
            <button
              v-for="(scale, size) in STROKE_SIZES"
              :key="size"
              type="button"
              :class="[
                'flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition',
                strokeSize === size ? 'border-primary bg-primary/10' : 'hover:bg-muted',
              ]"
              @click="strokeSize = size"
            >
              <span class="rounded-full bg-current" :style="{ width: `${4 + scale * 4}px`, height: `${4 + scale * 4}px` }" />
              {{ t(`kanji.text.${size}`) }}
            </button>
          </div>
          <Button class="w-full sm:w-auto" :disabled="recognizing || !strokes.length" @click="recognize">
            <Loader2 v-if="recognizing" class="mr-2 h-4 w-4 animate-spin" />
            <ScanText v-else class="mr-2 h-4 w-4" />
            {{ recognizing ? t('kanji.text.recognizing') : t('kanji.text.recognize') }}
          </Button>
        </div>

        <!-- Resultado -->
        <div v-if="selected" class="w-full max-w-[720px] space-y-3 rounded-xl border bg-card p-4">
          <p class="text-xs text-muted-foreground">{{ t('kanji.text.result') }}</p>
          <div class="flex items-center gap-2">
            <p class="japanese-text min-w-0 flex-1 break-words text-3xl">{{ selected }}</p>
            <button
              type="button"
              :title="copied ? t('kanji.text.copied') : t('kanji.text.copy')"
              class="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              @click="copy(selected)"
            >
              <Check v-if="copied" class="size-5 text-green-500" />
              <Copy v-else class="size-5" />
              <span class="sr-only">{{ copied ? t('kanji.text.copied') : t('kanji.text.copy') }}</span>
            </button>
          </div>

          <!-- Alternativas del reconocedor -->
          <div v-if="alternatives.length" class="space-y-1.5">
            <p class="text-xs text-muted-foreground">{{ t('kanji.text.alternatives') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="alt in alternatives"
                :key="alt"
                type="button"
                class="japanese-text rounded-full border px-3 py-1 text-sm transition hover:border-primary hover:bg-primary/10"
                @click="choose(alt)"
              >
                {{ alt }}
              </button>
            </div>
          </div>

          <!-- Traducción (a pedido) -->
          <div class="border-t pt-3">
            <p v-if="translation" class="text-base">{{ translation }}</p>
            <Button v-else variant="outline" size="sm" :disabled="translating" @click="translate">
              <Loader2 v-if="translating" class="mr-2 h-4 w-4 animate-spin" />
              <Languages v-else class="mr-2 h-4 w-4" />
              {{ translating ? t('kanji.text.translating') : t('kanji.text.translate') }}
            </Button>
          </div>
        </div>

        <p v-if="error" class="text-sm text-red-600">{{ t(error) }}</p>
      </CardContent>
    </Card>
  </div>
</template>
