<script setup>
// Práctica de 行書 (escritura semicursiva) por componentes (src/data/gyosho.js).
// Se calca el kanji modelo (fuente 行書) en el lienzo y "Validar" muestra:
//  - el kanji que reconoce el reconocedor de escritura (Google, sin IA): ✓ si es el esperado
//  - el porcentaje de calcado (cobertura y precisión respecto al modelo; src/lib/traceScore.js)
// La animación de trazos es la de 楷書 (KanjiVG): no hay datos abiertos de trazos de 行書.
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocalStorage } from '@vueuse/core'
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Loader2, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import DrawingCanvas from '@/components/DrawingCanvas.vue'
import StrokeOrder from '@/components/kanji/StrokeOrder.vue'
import { GYOSHO_FONT, GYOSHO_FONT_STACK, GYOSHO_UNITS } from '@/data/gyosho'
import { recognizeKanji } from '@/lib/handwriting'
import { traceScore } from '@/lib/traceScore'

const { t } = useI18n()

const unitId = ref(null)
const kanjiIndex = ref(0)
const unit = computed(() => GYOSHO_UNITS.find((u) => u.id === unitId.value) ?? null)
const kanji = computed(() => unit.value?.kanji[kanjiIndex.value] ?? '')
/** Mostrar el modelo de fondo (sin él se practica de memoria) */
const showGuide = useLocalStorage('gyosho-show-guide', true)

const canvas = ref(null)
const strokes = ref([])
const validating = ref(false)
const result = ref(null) // { ok, recognized, score, coverage, precision }

function openUnit(id) {
  unitId.value = id
  kanjiIndex.value = 0
}

function go(delta) {
  const n = unit.value.kanji.length
  kanjiIndex.value = (kanjiIndex.value + delta + n) % n
}

// Al cambiar de kanji (o de modo) se empieza de cero
watch([kanji, showGuide], () => {
  result.value = null
  canvas.value?.clear()
})

function onStrokes(next) {
  strokes.value = next
  result.value = null
}

/** El reconocedor puede dudar con el 行書: basta con que el kanji esté entre los 5 primeros */
const ACCEPT_TOP = 5

async function validate() {
  if (!strokes.value.length || validating.value) return
  validating.value = true
  try {
    const target = kanji.value
    const [candidates, trace] = await Promise.all([
      recognizeKanji(strokes.value, { max: 10 }),
      Promise.resolve(traceScore(strokes.value, { text: target, font: GYOSHO_FONT })),
    ])
    const ok = candidates.slice(0, ACCEPT_TOP).includes(target)
    result.value = { ok, recognized: ok ? target : (candidates[0] ?? ''), ...trace }
  } catch (err) {
    console.error('Error al validar:', err)
    result.value = { error: true }
  } finally {
    validating.value = false
  }
}

const scoreColor = (s) => (s >= 75 ? 'text-green-500' : s >= 50 ? 'text-amber-500' : 'text-red-500')
</script>

<template>
  <div class="min-h-screen bg-black pb-10 text-white">
    <div class="flex items-center justify-between gap-2 p-2">
      <Button v-if="unit" variant="ghost" size="sm" class="text-white hover:bg-white/20" @click="unitId = null">
        <ArrowLeft class="mr-2 h-4 w-4" /> {{ t('gyosho.units') }}
      </Button>
      <RouterLink v-else to="/main">
        <Button variant="ghost" size="sm" class="text-white hover:bg-white/20">
          <ArrowLeft class="mr-2 h-4 w-4" /> {{ t('common.home') }}
        </Button>
      </RouterLink>
      <h1 class="font-semibold"><span class="japanese-text">行書</span> · {{ t('gyosho.title') }}</h1>
      <span class="w-20" />
    </div>

    <!-- Unidades por componente -->
    <div v-if="!unit" class="mx-auto max-w-4xl px-3">
      <p class="mb-4 text-center text-sm text-white/70">{{ t('gyosho.intro') }}</p>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <button
          v-for="(u, i) in GYOSHO_UNITS"
          :key="u.id"
          type="button"
          class="flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-card p-4 text-card-foreground transition hover:border-primary"
          @click="openUnit(u.id)"
        >
          <span class="text-xs text-muted-foreground">{{ t('gyosho.unit', { n: i + 1 }) }}</span>
          <span class="text-5xl leading-tight" :style="{ fontFamily: GYOSHO_FONT_STACK }">{{ u.component }}</span>
          <span class="japanese-text text-sm font-medium">{{ u.name }}</span>
          <span class="text-lg tracking-wide text-muted-foreground" :style="{ fontFamily: GYOSHO_FONT_STACK }">
            {{ u.kanji.join('') }}
          </span>
        </button>
      </div>
    </div>

    <!-- Práctica -->
    <div v-else class="mx-auto max-w-4xl space-y-4 px-2 sm:px-3">
      <div class="flex flex-wrap items-center justify-center gap-2">
        <span class="japanese-text mr-1 text-sm text-white/70">{{ unit.component }} {{ unit.name }}</span>
        <button
          v-for="(k, i) in unit.kanji"
          :key="k"
          type="button"
          :class="[
            'flex size-11 items-center justify-center rounded-lg border text-2xl transition',
            i === kanjiIndex ? 'border-primary bg-primary/20' : 'border-white/15 hover:border-white/40',
          ]"
          :style="{ fontFamily: GYOSHO_FONT_STACK }"
          @click="kanjiIndex = i"
        >
          {{ k }}
        </button>
      </div>

      <div class="flex flex-col items-center gap-4 md:flex-row md:items-start md:justify-center">
        <!-- Lienzo con el modelo de fondo -->
        <div class="w-full max-w-[420px] space-y-3">
          <DrawingCanvas
            ref="canvas"
            :guide="showGuide ? kanji : ''"
            :guide-font="GYOSHO_FONT"
            :disabled="validating"
            @strokes-change="onStrokes"
          />
          <div class="flex items-center gap-2">
            <Button variant="outline" size="icon" class="text-foreground" :title="t('gyosho.prev')" @click="go(-1)">
              <ChevronLeft class="size-4" />
            </Button>
            <Button class="flex-1" :disabled="validating || !strokes.length" @click="validate">
              <Loader2 v-if="validating" class="mr-2 size-4 animate-spin" />
              {{ validating ? t('gyosho.validating') : t('gyosho.validate') }}
            </Button>
            <Button variant="outline" size="icon" class="text-foreground" :title="t('gyosho.next')" @click="go(1)">
              <ChevronRight class="size-4" />
            </Button>
          </div>
          <label class="flex items-center justify-center gap-2 text-sm text-white/80">
            <Switch v-model="showGuide" /> {{ t('gyosho.showGuide') }}
          </label>
        </div>

        <!-- Referencia y resultado -->
        <div class="flex w-full max-w-[420px] flex-col items-center gap-4 md:w-64">
          <div class="flex flex-col items-center gap-1 rounded-2xl bg-card p-3 text-card-foreground">
            <StrokeOrder :kanji="kanji" />
            <p class="max-w-56 text-center text-[11px] text-muted-foreground">{{ t('gyosho.strokeNote') }}</p>
          </div>

          <div v-if="result && !result.error" class="w-full space-y-3 rounded-2xl bg-card p-4 text-card-foreground">
            <div class="flex items-center gap-3">
              <span
                :class="['flex size-9 items-center justify-center rounded-full', result.ok ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500']"
              >
                <Check v-if="result.ok" class="size-5" />
                <X v-else class="size-5" />
              </span>
              <div>
                <p class="text-sm">{{ result.ok ? t('gyosho.recognized') : t('gyosho.notRecognized') }}</p>
                <p class="japanese-text text-3xl leading-tight">{{ result.recognized || '—' }}</p>
              </div>
            </div>
            <div class="space-y-1 border-t pt-3">
              <p class="text-sm">
                {{ t('gyosho.trace') }}:
                <strong :class="scoreColor(result.score)">{{ result.score }}%</strong>
              </p>
              <p class="text-xs text-muted-foreground">
                {{ t('gyosho.coverage') }} {{ result.coverage }}% · {{ t('gyosho.precision') }} {{ result.precision }}%
              </p>
              <p v-if="!showGuide" class="text-xs text-muted-foreground">{{ t('gyosho.traceNote') }}</p>
            </div>
          </div>
          <p v-else-if="result?.error" class="text-sm text-red-400">{{ t('gyosho.error') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
