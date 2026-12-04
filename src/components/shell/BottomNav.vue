<script setup>
// Barra inferior fija con las cuatro áreas y la cámara de Lens al centro (elevada).
// El punto rojo en 単語 avisa de que hay palabras falladas pendientes de repaso (復習).
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { House, MessageCircleHeart, Camera, Brush, BookOpenText } from '@lucide/vue'
import { useProgressStore } from '@/stores/progress'

const route = useRoute()
const { t } = useI18n()
const progress = useProgressStore()

const tabs = computed(() => [
  { to: '/main', area: 'home', icon: House, label: t('shell.tabs.home') },
  { to: '/avatar-chat', area: 'talk', icon: MessageCircleHeart, label: t('shell.tabs.talk') },
  { to: '/lens', area: 'lens', icon: Camera, label: t('shell.tabs.lens'), center: true },
  { to: '/kanji', area: 'kanji', icon: Brush, label: t('shell.tabs.kanji') },
  {
    to: '/words',
    area: 'words',
    icon: BookOpenText,
    label: t('shell.tabs.words'),
    due: progress.reviewPile.total,
  },
])

const activeArea = computed(() => route.meta.area ?? null)
</script>

<template>
  <nav
    :aria-label="t('shell.navLabel')"
    class="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
  >
    <ul class="panel mx-auto grid h-[4.25rem] max-w-md grid-cols-5 items-stretch px-1">
      <li v-for="tab in tabs" :key="tab.area" class="relative flex">
        <RouterLink
          :to="tab.to"
          :aria-current="activeArea === tab.area ? 'page' : undefined"
          class="group relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[0.6875rem] font-bold text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-primary"
        >
          <template v-if="tab.center">
            <span
              class="ribbon-sky ribbon -mt-7 size-[3.75rem] min-h-0 rounded-full p-0 ring-4 ring-[var(--panel)]"
              aria-hidden="true"
            >
              <component :is="tab.icon" class="size-7" :stroke-width="2.25" />
            </span>
            <span>{{ tab.label }}</span>
          </template>
          <template v-else>
            <span
              class="relative grid h-8 w-12 place-items-center rounded-full transition-colors group-aria-[current=page]:bg-primary/12"
              aria-hidden="true"
            >
              <component :is="tab.icon" class="size-[1.375rem]" :stroke-width="2.25" />
              <span v-if="tab.due" class="due-dot -top-0.5 right-1.5" />
            </span>
            <span>{{ tab.label }}</span>
            <span v-if="tab.due" class="sr-only">{{ t('shell.due', { n: tab.due }) }}</span>
          </template>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
