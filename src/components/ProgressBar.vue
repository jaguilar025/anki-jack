<script setup>
// Progreso de la ronda: una sola barra continua, partida en tramos (uno por tarjeta). Los
// tramos respondidos se tiñen de acierto o fallo y el de la tarjeta actual se marca más claro.
// Con rondas largas los tramos se juntan sin hueco y la barra se lee como un relleno continuo.
//  - props: total (tarjetas de la ronda), current (índice de la tarjeta actual, 0…total),
//           results (boolean[]: acierto/fallo de las ya respondidas), label (texto accesible)
import { computed } from 'vue'

const props = defineProps({
  total: { type: Number, required: true },
  current: { type: Number, required: true },
  results: { type: Array, default: () => [] },
  label: { type: String, default: '' },
})

// Hasta este número de tarjetas se ve el hueco entre tramos; más allá sería ruido
const MAX_GAPPED = 20

const total = computed(() => Math.max(0, props.total))
const gapped = computed(() => total.value <= MAX_GAPPED)

const segments = computed(() =>
  Array.from({ length: total.value }, (_, i) => {
    if (i < props.results.length) return props.results[i] ? 'right' : 'wrong'
    if (i === props.current) return 'current'
    return 'pending'
  }),
)

const toneClass = {
  right: 'bg-[#178a5f]',
  wrong: 'bg-destructive',
  current: 'bg-primary/35',
  pending: '',
}
</script>

<template>
  <div
    role="progressbar"
    :aria-valuenow="Math.min(current, total)"
    aria-valuemin="0"
    :aria-valuemax="total"
    :aria-label="label || undefined"
    :class="[
      'flex h-3 w-full overflow-hidden rounded-full bg-[var(--panel)] p-[2px] shadow-[inset_0_0_0_1px_rgb(22_35_74/0.1),0_4px_10px_-6px_rgb(22_35_74/0.35)] dark:bg-white/12',
      gapped ? 'gap-[2px]' : '',
    ]"
  >
    <span
      v-for="(tone, i) in segments"
      :key="i"
      :class="[
        'h-full min-w-0 flex-1 transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
        gapped ? 'rounded-full' : 'first:rounded-l-full last:rounded-r-full',
        toneClass[tone],
      ]"
    />
  </div>
</template>
