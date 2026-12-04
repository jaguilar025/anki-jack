<script setup>
// Esfera de personajes (WebGL) a pantalla completa. Solo dibuja y avisa; el texto, el audio
// y el botón de entrada los pone Landing.vue.
//  - props: items (personajes de voices.json)
//  - emits: active(item) → el personaje de delante cambió
//           moving(boolean) → empezó / terminó de girar
//           settle(item) → el usuario soltó la esfera (tocar o deslizar) y quedó en `item`
//  - expose: focusItem(index) → gira hasta dejar delante ese personaje
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'
import { InfiniteGridMenu, defaultItems } from './infinite-menu-gl.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
})
const emit = defineEmits(['active', 'moving', 'settle'])

const canvasRef = useTemplateRef('canvasRef')
let sketch = null
let lastIndex = -1
// Solo cuenta lo que hizo el usuario: la primera selección automática no suena
let userTouched = false

function handleActiveItem(index) {
  if (!props.items.length) return
  const itemIndex = index % props.items.length
  if (itemIndex === lastIndex) return
  lastIndex = itemIndex
  emit('active', props.items[itemIndex])
}

function handleItemSettled(item) {
  if (userTouched && item) emit('settle', item)
}

function onPointerDown() {
  userTouched = true
}

function handleResize() {
  sketch?.resize()
}

function initSketch() {
  const canvas = canvasRef.value
  if (!canvas) return
  sketch?.destroy()
  lastIndex = -1
  sketch = new InfiniteGridMenu(
    canvas,
    props.items.length ? props.items : defaultItems,
    handleActiveItem,
    (moving) => emit('moving', moving),
    (sk) => sk.run(),
    () => {},
    handleItemSettled,
  )
  handleResize()
}

/** Gira la esfera hasta el personaje `index` (de `items`) */
function focusItem(index) {
  sketch?.focusItem(index)
}

defineExpose({ focusItem })

onMounted(() => {
  initSketch()
  window.addEventListener('resize', handleResize)
})

watch(
  () => props.items,
  () => {
    if (canvasRef.value && sketch) initSketch()
  },
)

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  sketch?.destroy()
  sketch = null
})
</script>

<template>
  <canvas
    ref="canvasRef"
    class="block size-full cursor-grab outline-none active:cursor-grabbing"
    aria-hidden="true"
    @pointerdown="onPointerDown"
  />
</template>
