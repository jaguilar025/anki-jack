<script setup>
// Escribe texto a mano: lienzo ancho para frases en japonés. Al pulsar "Reconocer" se envían los
// trazos al reconocedor (Google, sin IA) y se muestra el texto detectado, con alternativas, botón
// de copiar y traducción opcional (IA sin razonamiento, /api/translate).
import { computed, nextTick, ref, watch } from 'vue'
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
// Grosor del trazo: barra continua (× sobre el grosor normal). Hereda la opción de antes
// (fino / medio / grueso) la primera vez.
const STROKE_MIN = 0.25
const STROKE_MAX = 2
const OLD_SIZES = { thin: 0.6, medium: 1, thick: 1.5 }
const strokeScale = useLocalStorage('handwrite-stroke-scale', OLD_SIZES[localStorage.getItem('handwrite-stroke-size')] ?? 1, {
  serializer: {
    read: (v) => Math.min(STROKE_MAX, Math.max(STROKE_MIN, Number(v) || 1)),
    write: (v) => String(v),
  },
})
/** Grosor aproximado en px para la muestra (el lienzo de un móvil mide ~350 px de ancho) */
const strokePreview = computed(() => Math.max(1.5, 9.5 * strokeScale.value))

const strokes = ref([])
const recognizing = ref(false)
const candidates = ref([])
const selected = ref('')
const translation = ref('')
const translating = ref(false)
/** Clave i18n del error mostrado (se traduce en la plantilla para seguir el idioma) */
const error = ref('')

const alternatives = computed(() => candidates.value.filter((c) => c !== selected.value))

// Furigana sobre los kanji del texto elegido (kuromoji en el servidor). Solo se pinta: copiar
// sigue copiando el texto tal cual, sin la lectura.
const ruby = ref([])
const HAS_KANJI = /[㐀-䶿一-鿿豈-﫿々]/u
watch(selected, async (text) => {
  ruby.value = []
  if (!text || !HAS_KANJI.test(text)) return
  try {
    const res = await fetch('/api/lens/reading', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    const data = await res.json()
    if (selected.value === text && Array.isArray(data.ruby)) ruby.value = data.ruby
  } catch (err) {
    console.warn('[DrawText] Sin furigana:', err)
  }
})
/** Trozos del texto: { text } o { text, rt } (kanji con su lectura) */
const parts = computed(() => {
  const text = selected.value
  const out = []
  let pos = 0
  for (const r of ruby.value) {
    if (r.start < pos || r.end > text.length) continue
    if (r.start > pos) out.push({ text: text.slice(pos, r.start) })
    out.push({ text: text.slice(r.start, r.end), rt: r.reading })
    pos = r.end
  }
  if (pos < text.length) out.push({ text: text.slice(pos) })
  return out
})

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
      <!-- Primera pantalla: la pista y el lienzo, que crece hasta ocupar todo el alto libre. El
           resultado va debajo (se desplaza hasta él): así el lienzo no cambia de tamaño -->
      <div class="flex h-[calc(100dvh-var(--draw-header,5rem)-max(1rem,env(safe-area-inset-bottom)))] min-h-[30rem] flex-col gap-3">
        <p class="panel px-4 py-3 text-[0.8125rem] leading-snug text-pretty">{{ t('kanji.text.hint') }}</p>
        <section class="panel flex min-h-0 flex-1 flex-col items-center gap-4 p-2.5 sm:p-4">
          <DrawingCanvas ref="canvas" wide fill :stroke-scale="strokeScale" :disabled="recognizing" @strokes-change="onStrokes" />

          <!-- Grosor del trazo + Reconocer (debajo del lienzo; en móvil el botón ocupa todo el ancho) -->
          <div class="flex w-full max-w-[720px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label class="flex min-h-11 w-full items-center gap-3 text-xs font-bold sm:max-w-xs">
              <span class="shrink-0 text-muted-foreground">{{ t('kanji.text.stroke') }}</span>
              <input
                v-model.number="strokeScale"
                type="range"
                :min="STROKE_MIN"
                :max="STROKE_MAX"
                step="0.05"
                class="h-11 min-w-0 flex-1 cursor-pointer rounded-full accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
                :aria-valuetext="`${Math.round(strokeScale * 100)}%`"
              />
              <!-- Muestra del grosor real del trazo -->
              <span class="grid size-11 shrink-0 place-items-center rounded-full bg-[#fffdf8] ring-1 ring-[#e3d9c6]" aria-hidden="true">
                <span class="rounded-full bg-[#16234a]" :style="{ width: `${strokePreview}px`, height: `${strokePreview}px` }" />
              </span>
            </label>
            <button type="button" class="ribbon ribbon-sky w-full sm:w-auto" :disabled="recognizing || !strokes.length" @click="recognize">
              <Loader2 v-if="recognizing" class="size-5 animate-spin" />
              <ScanText v-else class="size-5" :stroke-width="2.25" />
              {{ recognizing ? t('kanji.text.recognizing') : t('kanji.text.recognize') }}
            </button>
          </div>

          <p v-if="error" role="alert" class="text-sm font-bold text-destructive">{{ t(error) }}</p>
        </section>
      </div>

      <!-- Resultado -->
      <section v-if="selected" ref="result" aria-live="polite" class="panel scroll-mb-4 space-y-3 p-4">
        <h2 class="text-sm font-extrabold text-muted-foreground">{{ t('kanji.text.result') }}</h2>
        <div class="flex items-center gap-2">
          <!-- Interlineado alto: el furigana cabe dentro de la línea y la tarjeta no salta al cambiar
               entre opciones con y sin kanji (ni cuando llega la lectura) -->
          <p lang="ja" class="japanese-text min-w-0 flex-1 text-3xl leading-[2.3] break-words">
            <template v-for="(p, i) in parts" :key="i">
              <!-- La lectura no entra al seleccionar ni al copiar -->
              <ruby v-if="p.rt" class="[ruby-align:center]">{{ p.text }}<rt class="text-[0.45em] text-foreground/70 select-none">{{ p.rt }}</rt></ruby>
              <template v-else>{{ p.text }}</template>
            </template>
          </p>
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
