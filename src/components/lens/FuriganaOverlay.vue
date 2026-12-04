<script setup>
// Foto con el texto reconocido superpuesto en su posición, con furigana sobre los kanji.
//  - props: src (imagen enviada al OCR), data (respuesta de /api/lens/furigana),
//           showFurigana, clean (texto sobre fondo blanco en vez de transparente)
// El texto es seleccionable (como el texto de un PDF): cada carácter es un <span> invisible
// colocado sobre el original. El furigana no se selecciona, para copiar solo el texto.
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { unionBoxes } from '@/lib/lensGeometry'

const props = defineProps({
  src: { type: String, required: true },
  data: { type: Object, required: true },
  showFurigana: { type: Boolean, default: true },
  clean: { type: Boolean, default: false },
})

const img = useTemplateRef('img')
const scale = ref(1) // px en pantalla por px de la imagen
let observer = null

function measure() {
  if (img.value && props.data.width) scale.value = img.value.clientWidth / props.data.width
}
onMounted(() => {
  observer = new ResizeObserver(measure)
  observer.observe(img.value)
})
onBeforeUnmount(() => observer?.disconnect())

const lines = computed(() =>
  props.data.lines.map((line) => {
    const boxed = line.chars.filter((ch) => ch.box)
    // Tamaño de letra de la línea: el lado "corto" de sus caracteres (alto si es horizontal)
    const sizes = boxed.map((ch) => (line.vertical ? ch.box[2] : ch.box[3])).sort((a, b) => a - b)
    const charSize = sizes[Math.floor(sizes.length / 2)] ?? 0
    return {
      ...line,
      charSize,
      box: unionBoxes(boxed.map((ch) => ch.box)),
      ruby: line.ruby
        .map((r) => ({ ...r, box: unionBoxes(line.chars.slice(r.start, r.end).map((ch) => ch.box)) }))
        .filter((r) => r.box),
    }
  }),
)

const px = (v) => `${v * scale.value}px`

function charStyle(line, ch) {
  const [x, y, w, h] = ch.box
  const size = line.charSize * scale.value * 0.95
  return { left: px(x), top: px(y), width: px(w), height: px(h), fontSize: `${size}px`, lineHeight: px(h) }
}

function lineBgStyle(line) {
  const [x, y, w, h] = line.box
  const pad = line.charSize * 0.15
  return { left: px(x - pad), top: px(y - pad), width: px(w + pad * 2), height: px(h + pad * 2) }
}

function rubyStyle(line, r) {
  const [x, y, w, h] = r.box
  // Tamaño normal: ~45 % del carácter; si la lectura es más larga que el kanji (東京 → とうきょう)
  // se achica para caber en su largo y no encimarse con la del kanji vecino (mínimo 60 % y 8 px)
  const base = line.charSize * scale.value * 0.45
  const room = ((line.vertical ? h : w) * scale.value) / r.reading.length
  const size = Math.max(8, Math.min(base, Math.max(base * 0.6, room)))
  if (line.vertical) {
    // A la derecha del kanji, en vertical
    return { left: `${(x + w) * scale.value + 1}px`, top: px(y), height: px(h), width: `${size * 1.2}px`, fontSize: `${size}px` }
  }
  // Encima del kanji
  return { left: px(x), top: `${y * scale.value - size * 1.2}px`, width: px(w), height: `${size * 1.2}px`, fontSize: `${size}px` }
}
</script>

<template>
  <div class="relative w-full">
    <img ref="img" :src="src" alt="" class="block w-full select-none" draggable="false" @load="measure" />

    <div class="absolute inset-0">
      <template v-for="(line, li) in lines" :key="li">
        <!-- Modo "texto limpio": fondo blanco detrás de la línea -->
        <div v-if="clean && line.box" class="absolute rounded-sm bg-white/95" :style="lineBgStyle(line)" />

        <!-- Texto seleccionable en la posición de cada carácter -->
        <template v-for="(ch, ci) in line.chars" :key="ci">
          <span
            v-if="ch.box"
            class="lens-char japanese-text absolute flex items-center justify-center whitespace-pre"
            :class="clean ? 'text-black' : 'text-transparent'"
            :style="charStyle(line, ch)"
            >{{ ch.c }}</span
          >
        </template>
        <!-- Salto de línea al copiar -->
        <span class="lens-char absolute size-0 overflow-hidden">{{ '\n' }}</span>

        <!-- Furigana -->
        <template v-if="showFurigana">
          <span
            v-for="(r, ri) in line.ruby"
            :key="`r${ri}`"
            class="lens-ruby japanese-text pointer-events-none absolute flex select-none items-center justify-center whitespace-nowrap font-bold"
            :class="line.vertical && '[writing-mode:vertical-rl]'"
            :style="rubyStyle(line, r)"
            >{{ r.reading }}</span
          >
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* Selección visible aunque el texto sea transparente */
.lens-char::selection {
  background: color-mix(in srgb, var(--sky) 40%, transparent);
  color: inherit;
}
/* Furigana legible sobre cualquier foto: letra azul de acción con borde blanco (el rojo queda
   para lo pendiente y los errores). Color fijo del día: la foto no cambia con el tema. */
.lens-ruby {
  color: #1459c0;
  -webkit-text-stroke: 3px white;
  paint-order: stroke fill;
}
</style>
