<script setup>
// 単語: raíz del área de vocabulario. En medio, el mapa de capítulos y listas; abajo, fija
// sobre la barra, una sola cinta: sin lista elegida es "続きから" con la última lista (un toque
// y a estudiar); al elegir una lista pasa a "Estudiar" con su nombre. Sin última lista ni
// elección, la cinta no aparece (nada de bloques grises muertos). Ajustes en una hoja inferior.
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Play, SlidersHorizontal, List, RotateCcw, Swords, ChevronRight } from '@lucide/vue'
import HubHeader from '@/components/shell/HubHeader.vue'
import CategoryWheel from '@/components/CategoryWheel.vue'
import PracticeSheet from '@/components/words/PracticeSheet.vue'
import { listLabel } from '@/components/words/vocab'
import { peekSession } from '@/components/study/session'
import { useCategoriesStore } from '@/stores/categories'
import { usePracticeStore } from '@/stores/practice'
import { useProgressStore } from '@/stores/progress'

const router = useRouter()
const { t } = useI18n()
const categories = useCategoriesStore()
const practice = usePracticeStore()
const progress = useProgressStore()

const exists = (name) => Boolean(name && categories.allCategories[name])
const wordCount = (name) => categories.allCategories[name]?.length ?? 0
const display = (name) => listLabel(name, t)

// "続きから": la última lista jugada (o la última elegida), fijada al entrar en la pantalla
const resumeName = [progress.stats.lastCategory, practice.lastCategory].find(exists) ?? ''
const resume = computed(() => {
  if (!resumeName) return null
  const session = peekSession(resumeName, wordCount(resumeName))
  const stats = progress.listStats(resumeName)
  let detail = t('words.resume.fresh')
  if (session) detail = t('words.resume.session', { n: session.index + 1, total: session.total })
  else if (stats?.lastTotal) detail = t('words.resume.best', { best: stats.best ?? 0, total: stats.lastTotal })
  return { name: resumeName, detail, inProgress: Boolean(session) }
})

// Lista elegida en esta visita (al entrar no hay ninguna: la cinta ofrece 続きから)
const selected = ref('')
function onSelect(name) {
  selected.value = name
  if (name) practice.lastCategory = name
}

const hasShow = computed(() => practice.selectedShow.length > 0)
// A qué lista apunta la cinta: la elegida o, si no hay, la de 続きから
const target = computed(() => selected.value || resume.value?.name || '')

const cta = computed(() => {
  if (selected.value) {
    return {
      ja: '',
      title: t('words.cta.go'),
      detail: hasShow.value ? `${display(selected.value)} (${wordCount(selected.value)})` : t('words.cta.noShow'),
      aria: t('words.cta.study', { list: display(selected.value), n: wordCount(selected.value) }),
      resume: false,
    }
  }
  if (resume.value) {
    return {
      ja: '続きから',
      title: display(resume.value.name),
      detail: hasShow.value ? resume.value.detail : t('words.cta.noShow'),
      aria: t('words.resume.label', { list: display(resume.value.name) }),
      resume: true,
    }
  }
  return null
})

const settingsOpen = ref(false)

function study() {
  const name = target.value
  if (!exists(name) || !hasShow.value) return
  practice.lastCategory = name
  router.push(practice.studyRoute(name))
}

function viewList() {
  if (!target.value) return
  // Las mismas opciones de "Qué ves" deciden qué columnas tiene la tabla
  router.push({ path: '/table', query: { category: target.value } })
}
</script>

<template>
  <main class="bg-sky-world min-h-dvh">
    <!-- Barra de título (pantalla raíz: sin botón de volver) -->
    <HubHeader ja="単語" :label="t('words.title')" width="max-w-md">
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
    </HubHeader>

    <div class="mx-auto flex max-w-md flex-col gap-3 px-3 pb-[calc(10rem+env(safe-area-inset-bottom))]">
      <CategoryWheel :model-value="selected" :tree="categories.categoryTree" @update:model-value="onSelect" />

      <!-- 対戦: duelo multijugador (por ahora lleva a "Próximamente") -->
      <RouterLink
        to="/battle"
        class="panel flex min-h-14 items-center gap-3 px-3.5 py-2.5 outline-none active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span class="grid size-10 shrink-0 place-items-center rounded-full bg-primary/12 text-primary">
          <Swords class="size-5" :stroke-width="2.5" aria-hidden="true" />
        </span>
        <span class="flex min-w-0 flex-1 flex-col leading-tight">
          <span class="flex items-baseline gap-2">
            <span lang="ja" class="text-base font-extrabold">対戦</span>
            <span class="truncate text-sm font-extrabold">{{ t('words.battle.entry') }}</span>
          </span>
          <span class="truncate text-xs font-bold text-muted-foreground">{{ t('words.battle.entryHint') }}</span>
        </span>
        <span class="shrink-0 rounded-full bg-primary/12 px-2.5 py-1 text-[0.6875rem] font-extrabold text-primary">
          {{ t('common.soon') }}
        </span>
        <ChevronRight class="size-5 shrink-0 text-muted-foreground" :stroke-width="2.5" aria-hidden="true" />
      </RouterLink>
    </div>

    <template v-if="cta">
      <!-- Velo para que la lista no compita con la cinta fija -->
      <div
        class="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[calc(9.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[var(--sky-ground)] via-[var(--sky-ground)]/85 to-transparent"
        aria-hidden="true"
      />

      <!-- Cinta fija sobre la barra inferior: 続きから o Estudiar, y "Ver lista" al lado -->
      <div class="fixed inset-x-0 z-30 px-3" :style="{ bottom: 'calc(4.875rem + max(0.5rem, env(safe-area-inset-bottom)))' }">
        <div class="mx-auto flex max-w-md items-stretch gap-2">
          <button
            type="button"
            class="ribbon min-w-0 flex-1 justify-start pr-4 pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            :disabled="!hasShow"
            :aria-label="cta.aria"
            @click="study"
          >
            <RotateCcw v-if="cta.resume && resume?.inProgress" class="size-5 shrink-0" :stroke-width="2.75" aria-hidden="true" />
            <Play v-else class="size-5 shrink-0" fill="currentColor" :stroke-width="0" aria-hidden="true" />
            <span class="flex min-w-0 flex-1 flex-col leading-tight">
              <!-- 続きから: arriba la acción y su detalle, abajo la lista; Estudiar: al revés -->
              <template v-if="cta.ja">
                <span class="flex min-w-0 items-baseline gap-2">
                  <span lang="ja" class="shrink-0 text-base">{{ cta.ja }}</span>
                  <span class="truncate text-xs font-bold opacity-85">{{ cta.detail }}</span>
                </span>
                <span class="truncate text-sm">{{ cta.title }}</span>
              </template>
              <template v-else>
                <span class="text-base">{{ cta.title }}</span>
                <span class="truncate text-xs font-bold opacity-85">{{ cta.detail }}</span>
              </template>
            </span>
          </button>
          <button
            type="button"
            class="panel flex min-h-[3.25rem] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[1.375rem] px-3.5 text-[0.75rem] font-extrabold text-primary outline-none active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
            @click="viewList"
          >
            <List class="size-5" :stroke-width="2.5" aria-hidden="true" />
            {{ t('words.cta.view') }}
          </button>
        </div>
      </div>
    </template>

    <PracticeSheet v-model:open="settingsOpen" :category="target" />
  </main>
</template>
