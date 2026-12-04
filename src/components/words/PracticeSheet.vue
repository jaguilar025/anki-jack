<script setup>
// Hoja inferior "Ajustes" del modo de práctica: qué se ve en la tarjeta, en qué idioma y
// cómo se responde, cuántas tarjetas por ronda y el tiempo por tarjeta. Todo se guarda en el
// store de práctica. La traducción se nombra por su idioma real (las listas del curso la traen
// en inglés; las propias, en español) y no se puede enseñar lo mismo que se responde.
//  - v-model:open: si la hoja está abierta
//  - props: category (lista elegida, para nombrar el idioma de su traducción)
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { X } from '@lucide/vue'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { usePracticeStore, TIMER_PRESETS, ROUND_PRESETS, CONFLICTS } from '@/stores/practice'
import { useCategoriesStore } from '@/stores/categories'
import { translationLang, listDisplay } from '@/components/words/vocab'

const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  category: { type: String, default: '' },
})

const { t } = useI18n()
const practice = usePracticeStore()
const categories = useCategoriesStore()

// Idioma de la traducción de la lista elegida ('spanish' | 'english' | null si no hay lista)
const lang = computed(() => translationLang(categories.allCategories[props.category]))
const langLabel = computed(() => (lang.value ? t(`words.lang.${lang.value}`) : t('words.lang.translation')))

// Lo que se muestra y coincide con lo que se responde: desactivado (la tarjeta sería trivial)
const conflicts = computed(() => CONFLICTS[practice.answer] ?? [])

const showItems = computed(() => [
  { key: 'audio', label: t('words.settings.audio') },
  { key: 'kanji', label: t('words.settings.kanji') },
  { key: 'furigana', label: t('words.settings.furigana') },
  { key: 'english', label: langLabel.value },
].map((item) => ({ ...item, blocked: conflicts.value.includes(item.key) })))

const groups = computed(() => [
  {
    id: 'answer',
    label: t('words.settings.answer'),
    model: practice.answer,
    set: (v) => practice.setAnswer(v),
    note: lang.value ? t('words.settings.langNote', { list: listDisplay(props.category, t).title, lang: langLabel.value }) : '',
    options: [
      { value: 'japanese', label: t('words.settings.answerJapanese') },
      { value: 'english', label: langLabel.value },
    ],
  },
  {
    id: 'input',
    label: t('words.settings.input'),
    model: practice.input,
    set: (v) => (practice.input = v),
    options: [
      { value: 'choice', label: t('words.settings.inputChoice') },
      { value: 'type', label: t('words.settings.inputType') },
    ],
  },
  {
    id: 'round',
    label: t('words.settings.round'),
    model: ROUND_PRESETS.includes(Number(practice.round)) ? Number(practice.round) : 10,
    set: (v) => (practice.round = v),
    options: ROUND_PRESETS.map((n) => ({ value: n, label: n === 0 ? t('words.settings.roundAll') : String(n) })),
  },
  {
    id: 'timer',
    label: t('words.settings.timer'),
    model: Number(practice.timer),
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
          <SheetDescription class="text-[0.8125rem] font-medium">{{ t('words.settings.desc') }}</SheetDescription>
        </div>
        <SheetClose
          class="-mt-1 -mr-1 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          :aria-label="t('common.close')"
        >
          <X class="size-5" :stroke-width="2.5" />
        </SheetClose>
      </SheetHeader>

      <div class="flex flex-col gap-5">
        <!-- Qué se ve en la tarjeta: filas enteras pulsables -->
        <section class="flex flex-col gap-2">
          <h3 class="text-sm font-extrabold">{{ t('words.settings.show') }}</h3>
          <ul class="divide-y divide-border/70 overflow-hidden rounded-2xl bg-card">
            <li v-for="item in showItems" :key="item.key">
              <button
                type="button"
                role="switch"
                :aria-checked="practice.show[item.key] && !item.blocked"
                :aria-disabled="item.blocked || undefined"
                :class="[
                  'flex min-h-12 w-full items-center gap-3 px-4 text-left text-[0.9375rem] font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                  item.blocked ? 'cursor-not-allowed text-muted-foreground' : 'active:bg-primary/10',
                ]"
                @click="!item.blocked && practice.toggleShow(item.key)"
              >
                <span class="flex min-w-0 flex-1 flex-col leading-tight">
                  {{ item.label }}
                  <span v-if="item.blocked" class="text-xs font-bold">{{ t('words.settings.conflict') }}</span>
                </span>
                <span
                  :class="[
                    'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200',
                    practice.show[item.key] && !item.blocked ? 'bg-primary' : 'bg-input',
                    item.blocked && 'opacity-50',
                  ]"
                  aria-hidden="true"
                >
                  <span
                    :class="[
                      'absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      practice.show[item.key] && !item.blocked ? 'translate-x-5' : '',
                    ]"
                  />
                </span>
              </button>
            </li>
            <li v-if="practice.show.audio">
              <button
                type="button"
                role="switch"
                :aria-checked="practice.autoAudio"
                class="flex min-h-12 w-full items-center gap-3 py-2 pr-4 pl-8 text-left text-sm font-bold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-primary/10"
                @click="practice.autoAudio = !practice.autoAudio"
              >
                <span class="flex-1 text-pretty">{{ t('words.settings.autoAudio') }}</span>
                <span
                  :class="[
                    'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200',
                    practice.autoAudio ? 'bg-primary' : 'bg-input',
                  ]"
                  aria-hidden="true"
                >
                  <span
                    :class="[
                      'absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      practice.autoAudio ? 'translate-x-5' : '',
                    ]"
                  />
                </span>
              </button>
            </li>
          </ul>
        </section>

        <!-- Idioma de respuesta, forma de responder y tiempo: controles segmentados -->
        <section v-for="group in groups" :key="group.id" class="flex flex-col gap-2">
          <h3 :id="`practice-${group.id}`" class="text-sm font-extrabold">{{ group.label }}</h3>
          <div
            role="radiogroup"
            :aria-labelledby="`practice-${group.id}`"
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
          <p v-if="group.note" class="px-1 text-xs font-bold text-muted-foreground text-pretty">{{ group.note }}</p>
        </section>

        <SheetClose class="ribbon ribbon-sky mt-1 w-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          {{ t('words.settings.done') }}
        </SheetClose>
      </div>
    </SheetContent>
  </Sheet>
</template>
