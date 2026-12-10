<script setup>
// 単語: dos maneras de practicar. "語彙" (vocabulario: los capítulos y listas de siempre) va
// primero y en grande; "練習" (ejercicios de gramática: completar el hueco de una oración o
// diálogo) debajo. Mismo esquema que el hub de 会話.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronRight, BookOpenText } from '@lucide/vue'
import HubHeader from '@/components/shell/HubHeader.vue'
import { exerciseSets } from '@/data/excercices'
import { useProgressStore } from '@/stores/progress'

const { t } = useI18n()
const progress = useProgressStore()

const exerciseCount = computed(() => exerciseSets.reduce((n, s) => n + s.items.length, 0))
</script>

<template>
  <main class="bg-sky-world min-h-dvh pb-nav">
    <HubHeader ja="単語" :label="t('words.title')" :subtitle="t('words.hub.subtitle')" />

    <nav :aria-label="t('words.hub.toolsLabel')" class="mx-auto mt-4 flex max-w-xl flex-col gap-3 px-3">
      <!-- 語彙: vocabulario, la herramienta principal -->
      <RouterLink to="/words/vocab" class="panel group flex flex-col gap-4 p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring">
        <div class="flex items-center gap-4">
          <span aria-hidden="true" class="relative grid size-32 shrink-0 place-items-center rounded-2xl bg-primary/10">
            <span lang="ja" class="text-[4rem] leading-none font-extrabold text-primary">語</span>
            <span v-if="progress.reviewPile.total" class="due-dot top-2 right-2" />
          </span>
          <span class="flex min-w-0 flex-col gap-1">
            <span lang="ja" class="text-[1.75rem] leading-none font-extrabold">語彙</span>
            <span class="text-base leading-tight font-extrabold">{{ t('words.hub.vocab.name') }}</span>
            <span class="text-[0.8125rem] leading-snug text-muted-foreground text-pretty">{{ t('words.hub.vocab.description') }}</span>
          </span>
        </div>
        <span class="ribbon ribbon-sky w-full group-active:translate-y-0.5">
          <BookOpenText class="size-5" :stroke-width="2.25" />
          {{ t('words.hub.vocab.cta') }}
        </span>
      </RouterLink>

      <!-- 練習: ejercicios de gramática -->
      <RouterLink to="/words/exercises" class="panel flex items-center gap-3 p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring">
        <span aria-hidden="true" class="flex w-24 shrink-0 flex-col items-center gap-1 rounded-2xl bg-primary/10 px-1.5 py-2">
          <span lang="ja" class="text-sm font-bold">お酒<span class="mx-0.5 inline-block w-5 border-b-2 border-primary" />飲む</span>
          <span class="flex gap-1">
            <span lang="ja" class="rounded-md bg-background px-1.5 text-xs font-bold">を</span>
            <span lang="ja" class="rounded-md bg-primary px-1.5 text-xs font-bold text-primary-foreground">が</span>
          </span>
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span lang="ja" class="text-xl leading-tight font-extrabold">練習</span>
          <span class="text-sm leading-tight font-extrabold">{{ t('words.hub.exercises.name') }}</span>
          <span class="text-xs leading-snug text-muted-foreground text-pretty">
            {{ t('words.hub.exercises.description', { n: exerciseCount }) }}
          </span>
        </span>
        <ChevronRight class="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </RouterLink>
    </nav>
  </main>
</template>
