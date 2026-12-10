<script setup>
// Lista de mensajes con el último fijo abajo, flotando sobre el historial.
//  - El historial (todos menos el último) se desplaza por su cuenta: se puede subir a releer
//    mientras siguen llegando mensajes, sin que la lista salte.
//  - El último mensaje flota abajo, encima del historial; al final del historial queda un hueco
//    transparente de su misma altura, así que si no se toca nada se ve como una sola lista.
//  - El historial solo baja solo si ya estaba al final (si se subió a releer, se queda donde está).
//  - props: items ([{ key, … }]), gap (px entre tarjetas)
//  - slot por defecto: { item, floating } (floating: es el mensaje fijo de abajo)
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  items: { type: Array, required: true },
  gap: { type: Number, default: 10 },
})

const history = computed(() => props.items.slice(0, -1))
const latest = computed(() => props.items.at(-1) ?? null)

const scroller = ref(null)
const pinned = ref(null)
const pinnedHeight = ref(0)
/** ¿El historial está al final? (con margen, para no depender del píxel exacto) */
const atBottom = ref(true)

function onScroll() {
  const el = scroller.value
  if (el) atBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < 48
}

function toBottom() {
  const el = scroller.value
  if (el) el.scrollTop = el.scrollHeight
}

// Altura del mensaje fijo → hueco al final del historial (cambia mientras se escribe el texto)
let observer = null
watch(pinned, (el) => {
  observer?.disconnect()
  if (!el) return (pinnedHeight.value = 0)
  observer = new ResizeObserver(() => {
    pinnedHeight.value = el.offsetHeight
    if (atBottom.value) nextTick(toBottom)
  })
  observer.observe(el)
})
onBeforeUnmount(() => observer?.disconnect())

// Al llegar mensajes, el historial sigue al final solo si ya estaba ahí
watch(
  () => props.items.length,
  async () => {
    if (!atBottom.value) return
    await nextTick()
    toBottom()
  },
)
</script>

<template>
  <div class="relative min-h-0 flex-1">
    <div ref="scroller" class="absolute inset-0 overflow-y-auto overscroll-contain" @scroll.passive="onScroll">
      <ol class="flex flex-col" :style="{ gap: `${gap}px` }">
        <li v-for="item in history" :key="item.key">
          <slot :item="item" :floating="false" />
        </li>
        <!-- Hueco del mensaje fijo: si no se mueve nada, la lista se ve continua -->
        <li v-if="latest" aria-hidden="true" :style="{ height: `${pinnedHeight}px` }" />
      </ol>
    </div>

    <!-- Último mensaje, fijo abajo sobre el historial -->
    <div v-if="latest" ref="pinned" class="absolute inset-x-0 bottom-0" aria-live="polite">
      <slot :item="latest" :floating="true" />
    </div>
  </div>
</template>
