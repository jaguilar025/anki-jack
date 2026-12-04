<script setup>
// Estrellas del resultado (0–3), con entrada escalonada.
//  - props: stars (0–3), size ('md' | 'lg')
import { motion } from 'motion-v'
import { Star } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  stars: { type: Number, required: true },
  size: { type: String, default: 'lg' },
})

const { t } = useI18n()
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1]
</script>

<template>
  <div class="flex items-end justify-center gap-2" role="img" :aria-label="t('study.result.stars', { n: props.stars })">
    <motion.span
      v-for="i in 3"
      :key="i"
      :initial="{ opacity: 0, scale: 0.4, y: 12 }"
      :animate="{ opacity: 1, scale: 1, y: 0 }"
      :transition="{ duration: 0.7, delay: 0.15 + i * 0.16, ease: EASE_OUT_EXPO }"
      :class="['grid place-items-center', i === 2 ? '-translate-y-2' : '']"
      aria-hidden="true"
    >
      <Star
        :class="[
          size === 'lg' ? (i === 2 ? 'size-16' : 'size-12') : 'size-6',
          i <= props.stars
            ? 'text-[#ffbf1f] drop-shadow-[0_3px_0_rgb(190_110_0/0.45)]'
            : 'text-primary/20',
        ]"
        :fill="i <= props.stars ? 'currentColor' : 'none'"
        :stroke-width="i <= props.stars ? 1.25 : 2"
        :stroke="i <= props.stars ? '#c97a00' : 'currentColor'"
      />
    </motion.span>
  </div>
</template>
