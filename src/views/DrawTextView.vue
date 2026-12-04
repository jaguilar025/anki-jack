<script setup>
// Escribe texto a mano: lienzo ancho para frases en japonés. Al pulsar "Reconocer" se envían los
// trazos al reconocedor (Google, sin IA) y se muestra el texto detectado, con alternativas, botón
// de copiar y traducción opcional (IA sin razonamiento, /api/translate).
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocalStorage } from '@vueuse/core'
import { Check, Copy, Languages, Loader2, ScanText } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import AppHeader from '@/components/shell/AppHeader.vue'
import DrawingCanvas from '@/components/DrawingCanvas.vue'
import { recognizeText } from '@/lib/handwriting'
import { useCopy } from '@/composables/useCopy'

const { t, locale } = useI18n()
const { copied, copy } = useCopy()

// Proporción del lienzo: cambia con la pantalla (4:3 en móvil, 2:1 en grande), se lee al reconocer
const canvas = ref(null)
const result = ref(null)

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
    else {
      // El resultado aparece debajo del lienzo: se desplaza hasta él
      await nextTick()
      result.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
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
      body: JSON.stringify({ text: selected.value, to: ['es', 'zh'].includes(locale.value) ? locale.value : 'en' }),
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
  <div class="bg-sky-world flex min-h-dvh flex-col pb-[max(1rem,env(safe-area-inset-bottom))]">
    <AppHeader :title="t('kanji.text.title')" back="/kanji" />

    <!-- Mismo esquema que 書く: la pista arriba y el panel del lienzo apoyado abajo, con "Reconocer"
         al final, al alcance del pulgar. En móvil el panel casi toca los bordes: el lienzo usa casi
         todo el ancho -->
    <main class="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-2 sm:px-3">
      <p class="panel px-4 py-3 text-[0.8125rem] leading-snug text-pretty">{{ t('kanji.text.hint') }}</p>
      <section class="panel mt-auto flex flex-col items-center gap-4 p-2.5 sm:p-4">
        <DrawingCanvas ref="canvas" wide :stroke-scale="strokeScale" :disabled="recognizing" @strokes-change="onStrokes" />

        <!-- Grosor del trazo + Reconocer (debajo del lienzo; en móvil el botón ocupa todo el ancho) -->
        <div class="flex w-full max-w-[720px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" :aria-label="t('kanji.text.stroke')" class="flex items-center gap-1.5 text-xs font-bold">
            <span class="mr-1 text-muted-foreground">{{ t('kanji.text.stroke') }}</span>
            <button
              v-for="(scale, size) in STROKE_SIZES"
              :key="size"
              type="button"
              :aria-pressed="strokeSize === size"
              :class="[
                'flex min-h-11 items-center gap-1.5 rounded-full px-3 ring-1 transition outline-none focus-visible:ring-3 focus-visible:ring-ring',
                strokeSize === size ? 'bg-primary/12 text-primary ring-2 ring-primary' : 'ring-border hover:bg-accent',
              ]"
              @click="strokeSize = size"
            >
              <span class="rounded-full bg-current" :style="{ width: `${4 + scale * 4}px`, height: `${4 + scale * 4}px` }" />
              {{ t(`kanji.text.${size}`) }}
            </button>
          </div>
          <button type="button" class="ribbon ribbon-sky w-full sm:w-auto" :disabled="recognizing || !strokes.length" @click="recognize">
            <Loader2 v-if="recognizing" class="size-5 animate-spin" />
            <ScanText v-else class="size-5" :stroke-width="2.25" />
            {{ recognizing ? t('kanji.text.recognizing') : t('kanji.text.recognize') }}
          </button>
        </div>

        <p v-if="error" role="alert" class="text-sm font-bold text-destructive">{{ t(error) }}</p>
      </section>

      <!-- Resultado -->
      <section v-if="selected" ref="result" aria-live="polite" class="panel scroll-mb-4 space-y-3 p-4">
        <h2 class="text-sm font-extrabold text-muted-foreground">{{ t('kanji.text.result') }}</h2>
        <div class="flex items-center gap-2">
          <p lang="ja" class="japanese-text min-w-0 flex-1 text-3xl break-words">{{ selected }}</p>
          <button
            type="button"
            :title="copied ? t('kanji.text.copied') : t('kanji.text.copy')"
            class="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            @click="copy(selected)"
          >
            <Check v-if="copied" class="size-5 text-primary" />
            <Copy v-else class="size-5" />
            <span class="sr-only">{{ copied ? t('kanji.text.copied') : t('kanji.text.copy') }}</span>
          </button>
        </div>

        <!-- Alternativas del reconocedor -->
        <div v-if="alternatives.length" class="space-y-1.5">
          <p class="text-xs font-bold text-muted-foreground">{{ t('kanji.text.alternatives') }}</p>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="alt in alternatives"
              :key="alt"
              type="button"
              lang="ja"
              class="japanese-text min-h-11 rounded-full px-4 text-base ring-1 ring-border transition hover:bg-accent hover:ring-primary"
              @click="choose(alt)"
            >
              {{ alt }}
            </button>
          </div>
        </div>

        <!-- Traducción (a pedido) -->
        <div class="border-t border-border pt-3">
          <p v-if="translation" class="text-base">{{ translation }}</p>
          <Button v-else variant="outline" class="rounded-full" :disabled="translating" @click="translate">
            <Loader2 v-if="translating" class="size-4 animate-spin" />
            <Languages v-else class="size-4" />
            {{ translating ? t('kanji.text.translating') : t('kanji.text.translate') }}
          </Button>
        </div>
      </section>
    </main>
  </div>
</template>
