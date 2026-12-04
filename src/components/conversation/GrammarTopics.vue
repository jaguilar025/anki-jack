<script setup>
// Barra de gramática de la lección (entre el subtítulo del avatar y el campo de texto).
// Cada punto es un chip con su step (st1 / st2) en la esquina; tocarlo lo enfoca (otra vez lo
// quita) y "?" pide que el avatar lo explique. La pastilla del inicio permite cambiar de lección.
//  - props: lesson (datos de la lección), focus ({ st, grammar } | null), disabled
//  - emits: toggle(st, grammar), explain(grammar), change-lesson
import { useI18n } from 'vue-i18n'
import { ChevronDown, CircleHelp } from '@lucide/vue'
import { LEVEL_LABEL } from '@/lib/conversationPrompt'

defineProps({
  lesson: { type: Object, required: true },
  focus: { type: Object, default: null },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['toggle', 'explain', 'change-lesson'])
const { t } = useI18n()

const STEP_BADGE = {
  1: 'bg-primary text-primary-foreground',
  2: 'bg-[#6c50dc] text-white', // gema de 単語 (area-words)
}
</script>

<template>
  <div class="scrollbar-hide flex items-center gap-2 overflow-x-auto px-1 pt-2.5 pb-1.5">
    <button
      type="button"
      :title="t('conversation.changeLesson')"
      :aria-label="`${t('conversation.changeLesson')}: ${LEVEL_LABEL} ${lesson.lesson}`"
      class="panel flex min-h-11 shrink-0 items-center gap-1 rounded-full pr-2.5 pl-3.5 text-xs font-bold"
      @click="emit('change-lesson')"
    >
      <span lang="ja">{{ LEVEL_LABEL }} {{ lesson.lesson }}</span>
      <ChevronDown class="size-4" :stroke-width="2.5" aria-hidden="true" />
    </button>

    <template v-for="step in lesson.steps" :key="step.st">
      <div
        v-for="g in step.grammar"
        :key="`${step.st}-${g}`"
        :class="[
          'panel relative flex min-h-11 shrink-0 items-center rounded-full text-sm transition',
          focus?.st === step.st && focus?.grammar === g ? 'ring-2 ring-primary' : '',
        ]"
      >
        <button
          type="button"
          :disabled="disabled"
          :title="t('conversation.focus', { grammar: g })"
          :aria-pressed="focus?.st === step.st && focus?.grammar === g"
          lang="ja"
          class="japanese-text min-h-11 whitespace-nowrap pr-1 pl-3.5 disabled:opacity-60"
          @click="emit('toggle', step.st, g)"
        >
          {{ g }}
        </button>
        <button
          type="button"
          :disabled="disabled"
          :title="t('conversation.explain', { grammar: g })"
          :aria-label="t('conversation.explain', { grammar: g })"
          class="grid size-11 place-items-center rounded-full text-muted-foreground hover:text-foreground disabled:opacity-40"
          @click="emit('explain', g)"
        >
          <CircleHelp class="size-5" :stroke-width="2.25" />
        </button>
        <span
          :class="['absolute -right-1 -top-2 rounded-full px-1.5 text-[0.6875rem] font-bold leading-4', STEP_BADGE[step.st]]"
        >
          st{{ step.st }}
        </span>
      </div>
    </template>
  </div>
</template>
