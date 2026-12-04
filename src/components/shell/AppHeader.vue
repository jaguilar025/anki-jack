<script setup>
// Encabezado común de las pantallas internas: volver + título (+ subtítulo) + acciones.
//  - props: title, subtitle, back (ruta a la que vuelve; por defecto, atrás en el historial o /main),
//           transparent (sin panel, para pantallas a sangre completa)
//  - slot "actions": botones a la derecha
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ChevronLeft } from '@lucide/vue'

const props = defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  back: { type: String, default: '' },
  transparent: { type: Boolean, default: false },
})

const router = useRouter()
const { t } = useI18n()

function goBack() {
  if (props.back) router.push(props.back)
  else if (window.history.state?.back) router.back()
  else router.push('/main')
}
</script>

<template>
  <header class="pt-safe sticky top-0 z-30 px-3 pb-2">
    <div
      :class="[
        'mx-auto flex min-h-14 max-w-3xl items-center gap-2 px-1.5 py-1.5',
        transparent ? '' : 'panel',
      ]"
    >
      <button
        type="button"
        class="grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring outline-none"
        :aria-label="t('common.back')"
        @click="goBack"
      >
        <ChevronLeft class="size-6" :stroke-width="2.5" />
      </button>
      <div class="min-w-0 flex-1">
        <h1 class="truncate text-base leading-tight font-extrabold">{{ title }}</h1>
        <p v-if="subtitle" class="truncate text-xs text-muted-foreground">{{ subtitle }}</p>
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
