<script setup>
// Foto con las palabras del texto como zonas tocables (invisibles). Al tocar una se remarca la
// palabra completa y se muestra el recuadro de acciones (slot "actions") junto a ella.
//  - props: src, data (respuesta de /api/lens/furigana), selected ({ li, wi } | null)
//  - emits: select({ li, wi } | null) → índice de línea y de palabra (null = tocar fuera)
//  - slot actions: contenido del recuadro de acciones
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { unionBoxes } from '@/lib/lensGeometry'

const props = defineProps({
  src: { type: String, required: true },
  data: { type: Object, required: true },
  selected: { type: Object, default: null },
})
const emit = defineEmits(['select'])

const img = useTemplateRef('img')
const scale = ref(1)
const width = ref(0)
let observer = null

function measure() {
  if (!img.value || !props.data.width) return
  width.value = img.value.clientWidth
  scale.value = img.value.clientWidth / props.data.width
}
onMounted(() => {
  observer = new ResizeObserver(measure)
  observer.observe(img.value)
})
onBeforeUnmount(() => observer?.disconnect())

/** Zonas tocables: una por palabra (sin signos de puntuación) */
const zones = computed(() =>
  props.data.lines.flatMap((line, li) =>
    (line.words ?? []).flatMap((word, wi) => {
      if (word.punct) return []
      const box = unionBoxes(line.chars.slice(word.start, word.end).map((ch) => ch.box))
      return box ? [{ li, wi, box, vertical: line.vertical }] : []
    }),
  ),
)

const selectedZone = computed(() =>
  zones.value.find((z) => z.li === props.selected?.li && z.wi === props.selected?.wi),
)

const pad = 3 // px de margen alrededor de la palabra
const zoneStyle = ({ box: [x, y, w, h] }) => ({
  left: `${x * scale.value - pad}px`,
  top: `${y * scale.value - pad}px`,
  width: `${w * scale.value + pad * 2}px`,
  height: `${h * scale.value + pad * 2}px`,
})

const POPOVER_WIDTH = 260
const POPOVER_HEIGHT = 220 // alto aproximado del recuadro con traducción

/** Espacio que falta bajo la foto para que el recuadro no quede cortado en fotos bajas */
const extraSpace = computed(() => {
  const z = selectedZone.value
  if (!z) return 0
  const [, y, , h] = z.box.map((v) => v * scale.value)
  const imgHeight = props.data.height * scale.value
  if (y + h + POPOVER_HEIGHT < imgHeight || y >= POPOVER_HEIGHT) return 0
  return Math.max(0, y + h + 10 + POPOVER_HEIGHT - imgHeight)
})
/** Recuadro de acciones bajo la palabra (sobre ella si no cabe abajo), dentro de la foto */
const popoverStyle = computed(() => {
  const z = selectedZone.value
  if (!z) return {}
  const [x, y, w, h] = z.box.map((v) => v * scale.value)
  const half = Math.min(POPOVER_WIDTH, width.value) / 2
  const center = Math.min(Math.max(x + w / 2, half), width.value - half)
  // Abajo si cabe o si arriba tampoco hay sitio (abajo la foto crece con espacio extra; ver extraSpace)
  const below = y + h + POPOVER_HEIGHT < (props.data.height * scale.value || Infinity) || y < POPOVER_HEIGHT
  return {
    left: `${center}px`,
    width: `${Math.min(POPOVER_WIDTH, width.value)}px`,
    ...(below ? { top: `${y + h + 10}px` } : { bottom: `${props.data.height * scale.value - y + 10}px` }),
  }
})

</script>

<template>
  <div class="relative w-full" :style="{ paddingBottom: `${extraSpace}px` }" @click.self="emit('select', null)">
    <img
      ref="img"
      :src="src"
      alt=""
      class="block w-full select-none"
      draggable="false"
      @load="measure"
      @click="emit('select', null)"
    />

    <!-- Palabras tocables -->
    <button
      v-for="z in zones"
      :key="`${z.li}-${z.wi}`"
      type="button"
      class="absolute rounded-md transition-colors"
      :class="
        selectedZone === z
          ? 'bg-[#4aa8ff]/30 ring-2 ring-[#1459c0]'
          : 'hover:bg-[#4aa8ff]/15 active:bg-[#4aa8ff]/25'
      "
      :style="zoneStyle(z)"
      @click.stop="emit('select', { li: z.li, wi: z.wi })"
    />

    <!-- Acciones de la palabra -->
    <div
      v-if="selectedZone"
      class="panel absolute z-10 -translate-x-1/2 p-3 text-foreground"
      :style="popoverStyle"
      @click.stop
    >
      <slot name="actions" />
    </div>
  </div>
</template>
