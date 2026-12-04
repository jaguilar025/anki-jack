<script setup>
// Reloj de la tarjeta: un anillo que se vacía con los segundos que quedan dentro.
// Distinto a propósito de la barra de progreso de la sesión.
//  - props: remainingMs, totalMs, paused
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Pause } from '@lucide/vue'

const props = defineProps({
  remainingMs: { type: Number, required: true },
  totalMs: { type: Number, required: true },
  paused: { type: Boolean, default: false },
})

const { t } = useI18n()

const R = 15
const CIRC = 2 * Math.PI * R
const seconds = computed(() => Math.ceil(Math.max(0, props.remainingMs) / 1000))
const fraction = computed(() => (props.totalMs > 0 ? Math.max(0, props.remainingMs) / props.totalMs : 0))
// Últimos 5 segundos: el anillo y la cifra se ponen en tono de alerta
const urgent = computed(() => !props.paused && props.remainingMs <= 5000)
</script>

<template>
  <div
    role="timer"
    :aria-label="paused ? t('study.timer.paused') : t('study.timer.label', { s: seconds })"
    :class="['relative grid size-11 place-items-center', urgent ? 'text-destructive' : 'text-primary']"
  >
    <svg viewBox="0 0 36 36" class="absolute inset-0 size-full -rotate-90" aria-hidden="true">
      <circle cx="18" cy="18" :r="R" fill="var(--panel)" stroke="currentColor" stroke-opacity="0.16" stroke-width="4" />
      <circle
        cx="18"
        cy="18"
        :r="R"
        fill="none"
        stroke="currentColor"
        stroke-width="4"
        stroke-linecap="round"
        :stroke-dasharray="CIRC"
        :stroke-dashoffset="CIRC * (1 - fraction)"
        class="transition-[stroke-dashoffset] duration-100 ease-linear"
      />
    </svg>
    <Pause v-if="paused" class="relative size-4" fill="currentColor" :stroke-width="0" aria-hidden="true" />
    <span v-else class="relative text-[0.8125rem] leading-none font-extrabold tabular-nums" aria-hidden="true">
      {{ seconds }}<span class="text-[0.6875rem]">s</span>
    </span>
  </div>
</template>
