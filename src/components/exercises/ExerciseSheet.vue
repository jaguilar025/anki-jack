<script setup>
// Hoja inferior "Ajustes" de los ejercicios: cómo se responde (elegir o escribir) y el tiempo
// por tarjeta. La ronda es siempre el set entero y la oración siempre se ve, así que no hay más.
// Mismo aspecto que la hoja de vocabulario (PracticeSheet).
//  - v-model:open: si la hoja está abierta
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { X } from '@lucide/vue'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { TIMER_PRESETS } from '@/stores/practice'
import { useExercisePracticeStore } from '@/stores/exercisePractice'

const open = defineModel('open', { type: Boolean, default: false })

const { t } = useI18n()
const practice = useExercisePracticeStore()

const groups = computed(() => [
  {
    id: 'input',
    label: t('words.settings.input'),
    model: practice.input === 'type' ? 'type' : 'choice',
    set: (v) => (practice.input = v),
    options: [
      { value: 'choice', label: t('exercises.settings.inputChoice') },
      { value: 'type', label: t('words.settings.inputType') },
    ],
  },
  {
    id: 'timer',
    label: t('words.settings.timer'),
    model: TIMER_PRESETS.includes(Number(practice.timer)) ? Number(practice.timer) : 0,
    set: (v) => (practice.timer = v),
    options: TIMER_PRESETS.map((s) => ({
      value: s,
      label: s === 0 ? t('words.settings.untimed') : t('words.settings.seconds', { n: s }),
    })),
  },
])

// Flechas dentro de un grupo segmentado (patrón radiogroup)
function onSegmentKey(e, group) {
  const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
  if (!delta) return
  e.preventDefault()
  const i = group.options.findIndex((o) => o.value === group.model)
  const next = group.options[(i + delta + group.options.length) % group.options.length]
  group.set(next.value)
  e.currentTarget.querySelectorAll('[role="radio"]')[group.options.indexOf(next)]?.focus()
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent
      side="bottom"
      class="mx-auto max-h-[90dvh] max-w-md gap-0 overflow-y-auto rounded-t-[1.75rem] border-0 bg-background px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] [&>button:last-child]:hidden"
    >
      <div class="mx-auto mb-1 h-1.5 w-10 rounded-full bg-foreground/20" aria-hidden="true" />
      <SheetHeader class="flex-row items-start gap-2 px-0 pt-1 pb-3">
        <div class="min-w-0 flex-1">
          <SheetTitle class="text-lg font-extrabold">{{ t('words.settings.title') }}</SheetTitle>
          <SheetDescription class="text-[0.8125rem] font-medium">{{ t('exercises.settings.desc') }}</SheetDescription>
        </div>
        <SheetClose
          class="-mt-1 -mr-1 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          :aria-label="t('common.close')"
        >
          <X class="size-5" :stroke-width="2.5" />
        </SheetClose>
      </SheetHeader>

      <div class="flex flex-col gap-5">
        <section v-for="group in groups" :key="group.id" class="flex flex-col gap-2">
          <h3 :id="`exercise-${group.id}`" class="text-sm font-extrabold">{{ group.label }}</h3>
          <div
            role="radiogroup"
            :aria-labelledby="`exercise-${group.id}`"
            class="flex gap-1 rounded-full bg-muted p-1"
            @keydown="onSegmentKey($event, group)"
          >
            <button
              v-for="opt in group.options"
              :key="opt.value"
              type="button"
              role="radio"
              :aria-checked="group.model === opt.value"
              :tabindex="group.model === opt.value ? 0 : -1"
              :class="[
                'min-h-11 flex-1 rounded-full px-2 text-sm font-extrabold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                group.model === opt.value
                  ? 'bg-card text-primary shadow-[0_2px_6px_-2px_rgb(22_35_74/0.3)] dark:bg-primary dark:text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              ]"
              @click="group.set(opt.value)"
            >
              {{ opt.label }}
            </button>
          </div>
        </section>

        <p class="px-1 text-xs font-bold text-muted-foreground text-pretty">{{ t('exercises.settings.note') }}</p>

        <SheetClose class="ribbon ribbon-sky mt-1 w-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          {{ t('words.settings.done') }}
        </SheetClose>
      </div>
    </SheetContent>
  </Sheet>
</template>
