<script setup>
// Práctica de 行書 (escritura semicursiva) por componentes (src/data/gyosho.js).
// Se calca el kanji modelo (fuente 行書) en el lienzo y "Validar" muestra:
//  - el kanji que reconoce el reconocedor de escritura (Google, sin IA): acierto si es el esperado
//  - el porcentaje de calcado (cobertura y precisión respecto al modelo; src/lib/traceScore.js)
// La animación de trazos es la de 楷書 (KanjiVG): no hay datos abiertos de trazos de 行書.
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useLocalStorage } from '@vueuse/core'
import { Check, ChevronLeft, ChevronRight, Loader2, X } from '@lucide/vue'
import { Switch } from '@/components/ui/switch'
import AppHeader from '@/components/shell/AppHeader.vue'
import DrawingCanvas from '@/components/DrawingCanvas.vue'
import GyoshoStrokeOrder from '@/components/kanji/GyoshoStrokeOrder.vue'
import { GYOSHO_FONT, GYOSHO_FONT_STACK, GYOSHO_UNITS } from '@/data/gyosho'
import { recognizeKanji } from '@/lib/handwriting'
import { traceScore } from '@/lib/traceScore'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

// La unidad abierta va en la URL (?u=ninben): "volver" y el botón atrás regresan a la lista
const unitId = computed(() => route.query.u ?? null)
const kanjiIndex = ref(0)
const unit = computed(() => GYOSHO_UNITS.find((u) => u.id === unitId.value) ?? null)
const unitNumber = computed(() => GYOSHO_UNITS.findIndex((u) => u.id === unitId.value) + 1)
const kanji = computed(() => unit.value?.kanji[kanjiIndex.value] ?? '')
/** Mostrar el modelo de fondo (sin él se practica de memoria) */
const showGuide = useLocalStorage('gyosho-show-guide', true)

const canvas = ref(null)
const strokes = ref([])
const validating = ref(false)
const result = ref(null) // { ok, recognized, score, coverage, precision }

function openUnit(id) {
  router.push({ query: { u: id } })
}
watch(unitId, () => {
  kanjiIndex.value = 0
})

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

// Botones redondos ← → junto a Validar
const navButton =
  'grid size-12 shrink-0 place-items-center rounded-full bg-white/85 text-foreground ring-1 ring-border transition-colors outline-none hover:bg-white focus-visible:ring-3 focus-visible:ring-ring dark:bg-white/10'

// Verde = bien, ámbar = casi; el rojo se reserva para los avisos pendientes
const scoreColor = (s) =>
  s >= 75 ? 'text-emerald-700 dark:text-emerald-300' : s >= 50 ? 'text-amber-700 dark:text-amber-300' : 'text-foreground'
</script>

<template>
  <div class="bg-sky-world min-h-dvh pb-[max(2rem,env(safe-area-inset-bottom))]">
    <AppHeader
      :title="t('gyosho.title')"
      :subtitle="unit ? t('gyosho.unit', { n: unitNumber }) : t('gyosho.units')"
      :back="unit ? '/gyosho' : '/kanji'"
    />

    <!-- Unidades por componente -->
    <main v-if="!unit" class="mx-auto max-w-4xl px-3">
      <p class="panel mb-3 px-4 py-3 text-sm leading-snug text-pretty">
        <i18n-t keypath="gyosho.intro" scope="global">
          <template #gyosho><span lang="ja" class="font-bold">行書</span></template>
        </i18n-t>
      </p>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <button
          v-for="(u, i) in GYOSHO_UNITS"
          :key="u.id"
          type="button"
          class="panel flex flex-col items-center gap-1 p-4 transition outline-none hover:ring-2 hover:ring-primary focus-visible:ring-3 focus-visible:ring-ring active:translate-y-px"
          @click="openUnit(u.id)"
        >
          <span class="text-xs font-bold text-muted-foreground">{{ t('gyosho.unit', { n: i + 1 }) }}</span>
          <span lang="ja" class="text-5xl leading-tight" :style="{ fontFamily: GYOSHO_FONT_STACK }">{{ u.component }}</span>
          <span lang="ja" class="text-sm font-extrabold">{{ u.name }}</span>
          <span lang="ja" class="text-lg tracking-wide text-muted-foreground" :style="{ fontFamily: GYOSHO_FONT_STACK }">
            {{ u.kanji.join('') }}
          </span>
        </button>
      </div>
    </main>

    <!-- Práctica -->
    <main v-else class="mx-auto max-w-4xl space-y-3 px-2 sm:px-3">
      <div class="panel flex flex-wrap items-center justify-center gap-1.5 px-3 py-2">
        <span lang="ja" class="w-full text-center text-sm font-extrabold">{{ unit.component }} {{ unit.name }}</span>
        <button
          v-for="(k, i) in unit.kanji"
          :key="k"
          type="button"
          lang="ja"
          :aria-pressed="i === kanjiIndex"
          :class="[
            'flex size-11 items-center justify-center rounded-xl text-2xl transition outline-none focus-visible:ring-3 focus-visible:ring-ring',
            i === kanjiIndex ? 'bg-primary/12 text-primary ring-2 ring-primary' : 'ring-1 ring-border hover:bg-accent',
          ]"
          :style="{ fontFamily: GYOSHO_FONT_STACK }"
          @click="kanjiIndex = i"
        >
          {{ k }}
        </button>
      </div>

      <div class="flex flex-col items-center gap-3 md:flex-row md:items-start md:justify-center">
        <!-- Lienzo con el modelo de fondo -->
        <section class="panel w-full max-w-[440px] space-y-3 p-2.5">
          <DrawingCanvas
            ref="canvas"
            :guide="showGuide ? kanji : ''"
            :guide-font="GYOSHO_FONT"
            :disabled="validating"
            @strokes-change="onStrokes"
          />
          <!-- Como en 書く y 手書き: la acción principal queda al final del panel, al alcance del pulgar -->
          <label class="flex min-h-11 cursor-pointer items-center justify-center gap-2 text-sm font-bold">
            <Switch v-model="showGuide" /> {{ t('gyosho.showGuide') }}
          </label>
          <div class="flex items-center gap-2">
            <button type="button" :class="navButton" :aria-label="t('gyosho.prev')" @click="go(-1)">
              <ChevronLeft class="size-6" :stroke-width="2.5" />
            </button>
            <button type="button" class="ribbon ribbon-sky flex-1" :disabled="validating || !strokes.length" @click="validate">
              <Loader2 v-if="validating" class="size-5 animate-spin" />
              {{ validating ? t('gyosho.validating') : t('gyosho.validate') }}
            </button>
            <button type="button" :class="navButton" :aria-label="t('gyosho.next')" @click="go(1)">
              <ChevronRight class="size-6" :stroke-width="2.5" />
            </button>
          </div>
        </section>

        <!-- Referencia y resultado -->
        <div class="flex w-full max-w-[440px] flex-col gap-3 md:w-72">
          <section v-if="result && !result.error" aria-live="polite" class="panel space-y-3 p-4">
            <div class="flex items-center gap-3">
              <span
                :class="[
                  'flex size-10 shrink-0 items-center justify-center rounded-full',
                  result.ok ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-secondary text-muted-foreground',
                ]"
              >
                <Check v-if="result.ok" class="size-5" :stroke-width="3" />
                <X v-else class="size-5" :stroke-width="3" />
              </span>
              <div>
                <p class="text-sm font-bold">{{ result.ok ? t('gyosho.recognized') : t('gyosho.notRecognized') }}</p>
                <p lang="ja" class="japanese-text text-3xl leading-tight">{{ result.recognized || '—' }}</p>
              </div>
            </div>
            <div class="space-y-1 border-t border-border pt-3">
              <p class="text-sm">
                {{ t('gyosho.trace') }}:
                <strong :class="['text-lg font-extrabold tabular-nums', scoreColor(result.score)]">{{ result.score }}%</strong>
              </p>
              <p class="text-xs text-muted-foreground tabular-nums">
                {{ t('gyosho.coverage') }} {{ result.coverage }}% · {{ t('gyosho.precision') }} {{ result.precision }}%
              </p>
              <p v-if="!showGuide" class="text-xs text-muted-foreground">{{ t('gyosho.traceNote') }}</p>
            </div>
          </section>
          <p v-else-if="result?.error" role="alert" class="panel p-4 text-sm font-bold text-destructive">{{ t('gyosho.error') }}</p>

          <section class="panel flex flex-col items-center gap-1 p-3">
            <GyoshoStrokeOrder v-slot="{ source }" :kanji="kanji">
              <p class="max-w-64 text-center text-xs text-muted-foreground">
                <i18n-t :keypath="source === 'gyosho' ? 'gyosho.strokeNoteGyosho' : 'gyosho.strokeNote'" scope="global">
                  <template #kaisho><span lang="ja">楷書</span></template>
                  <template #gyosho><span lang="ja">行書</span></template>
                </i18n-t>
              </p>
            </GyoshoStrokeOrder>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
