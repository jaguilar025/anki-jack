<script setup>
/**
 * DrawingCanvas: lienzo para escribir a mano. Guarda los TRAZOS (no una imagen), que es lo que
 * usan los reconocedores de escritura.
 * Props:
 *  - disabled (Boolean): desactiva el dibujo y los botones.
 *  - wide (Boolean): lienzo para escribir frases (4:3 en móvil, 2:1 en pantallas grandes), con
 *    línea guía horizontal. Su proporción real se obtiene con getAspect() (expuesto).
 *    Por defecto es cuadrado con una cruz guía (un kanji).
 *  - fill (Boolean, con wide): en vez de proporción fija, el lienzo crece para ocupar el alto
 *    libre de su contenedor (que debe ser flex en columna y tener altura).
 *  - strokeScale (Number): multiplica el grosor del trazo (1 = normal). Redibuja al cambiar.
 *  - guide (String) + guideFont (String): kanji modelo semitransparente de fondo para calcar
 *    (se dibuja en el lienzo con src/lib/guideGlyph.js, igual que en la evaluación).
 * Emits:
 *  - strokes-change(strokes): al terminar, deshacer o borrar un trazo.
 *    strokes: Array<Array<{ x, y, t }>> con x (respecto al ancho) e y (respecto al alto)
 *    normalizados 0..1 y t en ms desde el primer trazo.
 * Slot por defecto: botones extra junto a "Limpiar" (p. ej. "Reconocer").
 * La guía va en un fondo aparte (CSS): no forma parte del dibujo.
 */
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { drawGuide, loadGuideFont } from '@/lib/guideGlyph'
import { Button } from '@/components/ui/button'
import { RotateCcw, Undo2 } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  disabled: { type: Boolean, default: false },
  wide: { type: Boolean, default: false },
  fill: { type: Boolean, default: false },
  strokeScale: { type: Number, default: 1 },
  guide: { type: String, default: '' },
  guideFont: { type: String, default: '' },
})
const emit = defineEmits(['strokes-change'])

const canvasRef = useTemplateRef('canvasRef')
const strokes = ref([])
let current = null
let startTime = 0
let ctx = null
let width = 0
let height = 0
let resizeObserver = null

// --- Tamaño (nítido en pantallas de alta densidad) ---

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return
  width = canvas.clientWidth
  height = canvas.clientHeight
  const dpr = window.devicePixelRatio || 1
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  redraw()
}

// --- Dibujo ---

function setStyle() {
  ctx.strokeStyle = getComputedStyle(canvasRef.value).color
  // En frases las letras son más pequeñas que el lienzo: trazo relativo al alto (como si fuera
  // 4:3 a lo sumo, para que un lienzo alto no dé trazos más gruesos)
  const base = props.wide ? Math.min(height, width * 0.75) / 28 : height / 45
  ctx.lineWidth = Math.max(1.5, base * props.strokeScale)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}

function drawStroke(stroke) {
  if (!stroke.length) return
  ctx.beginPath()
  ctx.moveTo(stroke[0].x * width, stroke[0].y * height)
  // Un toque sin movimiento se dibuja como punto
  if (stroke.length === 1) ctx.lineTo(stroke[0].x * width + 0.1, stroke[0].y * height)
  for (const p of stroke.slice(1)) ctx.lineTo(p.x * width, p.y * height)
  ctx.stroke()
}

function redraw() {
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  if (props.guide) drawGuide(ctx, { text: props.guide, font: props.guideFont, w: width, h: height })
  setStyle()
  strokes.value.forEach(drawStroke)
}

function point(event) {
  const rect = canvasRef.value.getBoundingClientRect()
  return {
    x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    t: performance.now() - startTime,
  }
}

function onPointerDown(event) {
  if (props.disabled || !event.isPrimary) return
  event.preventDefault()
  canvasRef.value.setPointerCapture(event.pointerId)
  if (!strokes.value.length) startTime = performance.now()
  current = [point(event)]
  setStyle()
  drawStroke(current)
}

function onPointerMove(event) {
  if (!current) return
  event.preventDefault()
  // Con lápiz/táctil el navegador agrupa puntos: se usan todos para un trazo suave
  const events = event.getCoalescedEvents?.() ?? [event]
  const prev = current[current.length - 1]
  for (const e of events) current.push(point(e))
  ctx.beginPath()
  ctx.moveTo(prev.x * width, prev.y * height)
  for (const p of current.slice(-events.length)) ctx.lineTo(p.x * width, p.y * height)
  ctx.stroke()
}

function onPointerUp() {
  if (!current) return
  strokes.value = [...strokes.value, current]
  current = null
  emit('strokes-change', strokes.value)
}

function undo() {
  if (!strokes.value.length) return
  strokes.value = strokes.value.slice(0, -1)
  redraw()
  emit('strokes-change', strokes.value)
}

function clear() {
  strokes.value = []
  redraw()
  emit('strokes-change', strokes.value)
}

/** Ancho / alto actual del lienzo (el reconocedor necesita la proporción real) */
const getAspect = () => (height ? width / height : 1)

defineExpose({ clear, getAspect, getStrokes: () => strokes.value })

watch(() => props.strokeScale, redraw)

// El modelo de fondo necesita su fuente cargada; al cambiar de kanji se empieza de cero
watch(
  () => [props.guide, props.guideFont],
  async () => {
    if (props.guide && props.guideFont) await loadGuideFont(props.guideFont)
    const hadStrokes = strokes.value.length > 0
    strokes.value = []
    redraw()
    if (hadStrokes) emit('strokes-change', strokes.value)
  },
  { immediate: true },
)

onMounted(() => {
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvasRef.value)
})
onBeforeUnmount(() => resizeObserver?.disconnect())
</script>

<template>
  <div :class="['flex w-full flex-col items-center gap-3', fill && 'min-h-0 flex-1']">
    <!-- Guía con CSS: cruz central (kanji) o línea horizontal (frases) -->
    <canvas
      ref="canvasRef"
      :class="[
        'w-full cursor-crosshair touch-none rounded-2xl bg-[#fffdf8] text-[#16234a] ring-1 ring-[#e3d9c6]',
        wide && fill
          ? 'line-guide min-h-56 max-w-[720px] flex-1'
          : wide
            ? 'line-guide aspect-[4/3] max-w-[720px] sm:aspect-[2/1]'
            : 'kanji-grid aspect-square max-w-[420px]',
      ]"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    />

    <div :class="['flex w-full justify-between gap-2', wide ? 'max-w-[720px]' : 'max-w-[420px]']">
      <Button variant="outline" class="rounded-full" :disabled="disabled || !strokes.length" @click="undo">
        <Undo2 class="size-4" />
        {{ t('kanji.canvas.undo') }}
      </Button>
      <Button variant="outline" class="rounded-full" :disabled="disabled || !strokes.length" @click="clear">
        <RotateCcw class="size-4" />
        {{ t('kanji.canvas.clear') }}
      </Button>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.line-guide {
  background-image: linear-gradient(to bottom, transparent calc(50% - 1px), #c9def5 calc(50% - 1px), #c9def5 calc(50% + 1px), transparent calc(50% + 1px));
}
.kanji-grid {
  background-image:
    linear-gradient(to right, transparent calc(50% - 1px), #f0c9c0 calc(50% - 1px), #f0c9c0 calc(50% + 1px), transparent calc(50% + 1px)),
    linear-gradient(to bottom, transparent calc(50% - 1px), #f0c9c0 calc(50% - 1px), #f0c9c0 calc(50% + 1px), transparent calc(50% + 1px));
}
</style>
