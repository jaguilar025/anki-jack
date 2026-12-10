<script setup>
// 練習: lista de sets de ejercicios de gramática (src/data/excercices). Como la de vocabulario:
// se elige un set y la cinta fija de abajo lo empieza; los ajustes (elegir/escribir y tiempo por
// tarjeta) en una hoja inferior. Al entrar queda elegido el último set jugado (o el primero).
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Play, RotateCcw, SlidersHorizontal, Check, Star } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import ExerciseSheet from '@/components/exercises/ExerciseSheet.vue'
import { setLabel, sessionKey } from '@/components/exercises/sets'
import { exerciseSets, exerciseSetById } from '@/data/excercices'
import { peekSession } from '@/components/study/session'
import { starsFor } from '@/components/words/vocab'
import { useExercisePracticeStore } from '@/stores/exercisePractice'
import { useProgressStore } from '@/stores/progress'

const router = useRouter()
const { t } = useI18n()
const practice = useExercisePracticeStore()
const progress = useProgressStore()

const rows = computed(() =>
  exerciseSets.map((s) => {
    const stats = progress.listStats(sessionKey(s.id))
    const session = peekSession(sessionKey(s.id), s.items.length)
    let detail = t('exercises.list.count', s.items.length)
    if (session) detail = t('words.resume.session', { n: session.index + 1, total: session.total })
    else if (stats?.lastTotal) detail = t('words.browser.best', { best: stats.best ?? 0, total: stats.lastTotal })
    return {
      set: s,
      label: setLabel(s, t),
      detail,
      inProgress: Boolean(session),
      stars: stats?.lastTotal ? starsFor(stats.best ?? 0, stats.lastTotal) : null,
    }
  }),
)

const selected = ref(exerciseSetById[practice.lastSet] ? practice.lastSet : (exerciseSets[0]?.id ?? ''))
const selectedRow = computed(() => rows.value.find((r) => r.set.id === selected.value) ?? null)

function select(id) {
  selected.value = id
  practice.lastSet = id
}

function start() {
  if (!selectedRow.value) return
  practice.lastSet = selected.value
  router.push(practice.studyRoute(selected.value))
}

const settingsOpen = ref(false)
</script>

<template>
  <main class="bg-sky-world min-h-dvh">
    <AppHeader :title="t('exercises.title')" :subtitle="t('exercises.subtitle')" back="/words">
      <template #actions>
        <button
          type="button"
          class="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary/12 px-3.5 text-sm font-extrabold text-primary outline-none transition-colors hover:bg-primary/18 focus-visible:ring-2 focus-visible:ring-ring active:translate-y-px"
          aria-haspopup="dialog"
          @click="settingsOpen = true"
        >
          <SlidersHorizontal class="size-[1.125rem]" :stroke-width="2.5" aria-hidden="true" />
          {{ t('words.settings.open') }}
        </button>
      </template>
    </AppHeader>

    <div class="mx-auto flex max-w-md flex-col gap-3 px-3 pb-[calc(10rem+env(safe-area-inset-bottom))]">
      <p v-if="rows.length === 0" class="panel px-4 py-6 text-center font-bold text-muted-foreground">{{ t('exercises.list.empty') }}</p>

      <div v-else role="radiogroup" :aria-label="t('exercises.list.label')" class="flex flex-col gap-2.5">
        <button
          v-for="row in rows"
          :key="row.set.id"
          type="button"
          role="radio"
          :aria-checked="selected === row.set.id"
          :class="[
            'panel flex min-h-16 items-center gap-3 px-3.5 py-2.5 text-left outline-none transition-shadow active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring',
            selected === row.set.id && 'ring-3 ring-primary',
          ]"
          @click="select(row.set.id)"
        >
          <span
            lang="ja"
            class="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/12 text-lg font-extrabold text-primary"
            aria-hidden="true"
          >
            {{ row.set.number ?? '練' }}
          </span>
          <span class="flex min-w-0 flex-1 flex-col leading-tight">
            <span class="truncate text-base font-extrabold">{{ row.label }}</span>
            <span class="truncate text-xs font-bold text-muted-foreground">{{ row.detail }}</span>
          </span>
          <span v-if="row.stars !== null" class="flex shrink-0 gap-0.5" :aria-label="t('words.browser.stars', { n: row.stars })">
            <Star
              v-for="i in 3"
              :key="i"
              class="size-4"
              :class="i <= row.stars ? 'text-[#f5b301]' : 'text-muted-foreground/30'"
              fill="currentColor"
              :stroke-width="0"
              aria-hidden="true"
            />
          </span>
          <span
            v-if="selected === row.set.id"
            class="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
            aria-hidden="true"
          >
            <Check class="size-4" :stroke-width="3" />
          </span>
        </button>
      </div>
    </div>

    <template v-if="selectedRow">
      <div
        class="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[calc(9.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[var(--sky-ground)] via-[var(--sky-ground)]/85 to-transparent"
        aria-hidden="true"
      />
      <div class="fixed inset-x-0 z-30 px-3" :style="{ bottom: 'calc(4.875rem + max(0.5rem, env(safe-area-inset-bottom)))' }">
        <div class="mx-auto flex max-w-md">
          <button
            type="button"
            class="ribbon min-w-0 flex-1 justify-start pr-4 pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            :aria-label="t('exercises.cta.label', { set: selectedRow.label })"
            @click="start"
          >
            <RotateCcw v-if="selectedRow.inProgress" class="size-5 shrink-0" :stroke-width="2.75" aria-hidden="true" />
            <Play v-else class="size-5 shrink-0" fill="currentColor" :stroke-width="0" aria-hidden="true" />
            <span class="flex min-w-0 flex-1 flex-col leading-tight">
              <span class="text-base">{{ selectedRow.inProgress ? t('exercises.cta.resume') : t('words.cta.go') }}</span>
              <span class="truncate text-xs font-bold opacity-85">{{ selectedRow.label }} · {{ selectedRow.detail }}</span>
            </span>
          </button>
        </div>
      </div>
    </template>

    <ExerciseSheet v-model:open="settingsOpen" />
  </main>
</template>
