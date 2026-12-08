<script setup>
// Orden de trazos en 行書, con la tinta de la fuente de 衡山 apareciendo trazo a trazo.
// Datos: public/data/gyosho-strokes/<hex>.json (se generan con scripts/gyosho-strokes.py): la
// silueta del glifo y, por trazo, su región y su línea central. Cada línea central se dibuja con
// un pincel grueso recortado a su región y a la silueta, así la tinta sigue el recorrido del pincel.
// Si el kanji aún no tiene datos de 行書, muestra el orden de 楷書 (KanjiVG).
//  - slot por defecto: { source: 'gyosho' | 'kaisho' } para la nota que acompaña
import { computed, ref, useId, watch } from 'vue'
import { Loader2, RotateCcw } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import StrokeOrder from '@/components/kanji/StrokeOrder.vue'

const { t } = useI18n()

const props = defineProps({
  kanji: { type: String, required: true },
})

const data = ref(null)
const status = ref('loading') // 'loading' | 'ready' | 'missing'
const run = ref(0)
const uid = useId()

const BRUSH = 160 // ancho del pincel (unidades de la caja de 1024): cubre el trazo más grueso
const GAP = 0.12

async function load() {
  status.value = 'loading'
  data.value = null
  const requested = props.kanji
  const hex = requested.codePointAt(0).toString(16).padStart(5, '0')
  try {
    const res = await fetch(`/data/gyosho-strokes/${hex}.json`)
    if (!res.ok) throw new Error(String(res.status))
    const json = await res.json()
    if (requested !== props.kanji) return
    data.value = json
    status.value = 'ready'
    run.value++
  } catch {
    if (requested === props.kanji) status.value = 'missing'
  }
}

watch(() => props.kanji, load, { immediate: true })

const length = (pts) => pts.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - pts[i][0], y - pts[i][1]), 0)

/** Trazos listos para dibujar: ruta de la línea central, tiempos y posición del número */
const strokes = computed(() => {
  let at = 0
  return (data.value?.strokes ?? []).map((s) => {
    const pts = s.median
    const duration = 0.3 + length(pts) / 1500 // más largo, más tiempo (≈ velocidad de pincel constante)
    const delay = at
    at += duration + GAP
    const [[x0, y0], [x1, y1]] = pts
    const k = 70 / (Math.hypot(x1 - x0, y1 - y0) || 1)
    return {
      clip: s.clip,
      d: 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L'),
      duration,
      delay,
      // Posición calculada por el script (hueco libre de tinta); si no, un poco antes del inicio
      label: s.label ? { x: s.label[0], y: s.label[1] } : { x: x0 - (x1 - x0) * k, y: y0 - (y1 - y0) * k },
    }
  })
})
</script>

<template>
  <div v-if="status === 'missing'" class="contents">
    <StrokeOrder :kanji="kanji" />
    <slot source="kaisho" />
  </div>

  <div v-else class="flex flex-col items-center gap-2">
    <div class="relative aspect-square w-44 rounded-2xl bg-[#fffdf8] text-[#16234a] ring-1 ring-[#e3d9c6]">
      <div v-if="status === 'loading'" class="absolute inset-0 flex items-center justify-center">
        <Loader2 class="size-6 animate-spin text-[#47577d]" />
      </div>

      <svg v-else :key="run" :viewBox="`-40 -40 ${data.size + 80} ${data.size + 80}`" class="size-full" aria-hidden="true">
        <defs>
          <clipPath :id="`${uid}-glyph`">
            <path :d="data.outline" :transform="data.transform" />
          </clipPath>
          <clipPath v-for="(s, i) in strokes" :id="`${uid}-s${i}`" :key="i">
            <path :d="s.clip" />
          </clipPath>
        </defs>

        <!-- Guía: el kanji completo en gris claro -->
        <path :d="data.outline" :transform="data.transform" fill="#dfe7f2" />

        <!-- Tinta: cada trazo se pinta siguiendo su línea central, dentro de su región -->
        <g :clip-path="`url(#${uid}-glyph)`">
          <g v-for="(s, i) in strokes" :key="i" :clip-path="`url(#${uid}-s${i})`">
            <path
              :d="s.d"
              pathLength="1"
              class="stroke-anim fill-none stroke-current"
              :stroke-width="BRUSH"
              stroke-linecap="round"
              stroke-linejoin="round"
              :style="{ animationDuration: `${s.duration}s`, animationDelay: `${s.delay}s` }"
            />
          </g>
        </g>

        <!-- Números de trazo -->
        <text
          v-for="(s, i) in strokes"
          :key="`n${i}`"
          :x="s.label.x"
          :y="s.label.y"
          font-size="72"
          text-anchor="middle"
          dominant-baseline="central"
          stroke="#fffdf8"
          stroke-width="14"
          paint-order="stroke"
          class="stroke-num fill-[#1459c0] font-bold"
          :style="{ animationDelay: `${s.delay}s` }"
        >
          {{ i + 1 }}
        </text>
      </svg>
    </div>

    <button
      v-if="status === 'ready'"
      type="button"
      class="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      @click="run++"
    >
      <RotateCcw class="size-3.5" /> {{ t('kanji.order.repeat', { count: strokes.length }) }}
    </button>
    <slot v-if="status === 'ready'" source="gyosho" />
  </div>
</template>

<style scoped>
.stroke-anim {
  /* Oculto hasta su turno: con la punta redonda, el inicio se vería desde el principio */
  visibility: hidden;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation-name: draw;
  animation-timing-function: cubic-bezier(0.45, 0, 0.4, 1);
  animation-fill-mode: forwards;
}
.stroke-num {
  opacity: 0;
  animation: appear 0.2s forwards;
}
@keyframes draw {
  from {
    visibility: visible;
  }
  to {
    visibility: visible;
    stroke-dashoffset: 0;
  }
}
@keyframes appear {
  to {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .stroke-anim {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
  }
}
</style>
