<script setup>
// Aviso de "Próximamente" para las funciones que aún no están listas (対戦, 通訳…): icono de la
// función, sello de próximamente, la compañera lo anuncia y un botón para volver.
//  - props: icon (componente de lucide), ja (frase de la compañera, admite 漢字[かな]),
//           sub (traducción / explicación), back (ruta), backLabel
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ChevronLeft } from '@lucide/vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import { useCompanion } from '@/composables/useCompanion'

defineProps({
  icon: { type: [Object, Function], required: true },
  ja: { type: String, required: true },
  sub: { type: String, default: '' },
  back: { type: String, required: true },
  backLabel: { type: String, required: true },
})

const router = useRouter()
const { t } = useI18n()
const { name: companionName } = useCompanion()
</script>

<template>
  <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-5 px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
    <div class="flex flex-col items-center gap-3 text-center">
      <span class="grid size-20 place-items-center rounded-full bg-primary/12 text-primary">
        <component :is="icon" class="size-10" :stroke-width="2.25" aria-hidden="true" />
      </span>
      <p class="rounded-full bg-primary px-3 py-1 text-xs font-extrabold tracking-wide text-primary-foreground uppercase">
        {{ t('common.soon') }}
      </p>
    </div>

    <CompanionBubble :ja="ja" :sub="sub" :name="companionName" tail="none" />

    <button
      type="button"
      class="panel flex min-h-12 w-full items-center justify-center gap-2 font-extrabold text-primary outline-none active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
      @click="router.push(back)"
    >
      <ChevronLeft class="size-5" :stroke-width="2.5" aria-hidden="true" />
      {{ backLabel }}
    </button>
  </div>
</template>
