<script setup>
// 漢字: las tres herramientas de escritura juntas. "書く" (dibujar y reconocer un kanji) va
// primero y en grande; "手書き" (frases a mano) y "行書" (caligrafía semicursiva) debajo.
// Cada una se presenta con glifos reales: 明朝 para el estudio, Kouzan Gyosho para el 行書.
import { useI18n } from 'vue-i18n'
import { ChevronRight, PenLine } from '@lucide/vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import HubHeader from '@/components/shell/HubHeader.vue'
import { useCompanion } from '@/composables/useCompanion'
import { GYOSHO_FONT_STACK } from '@/data/gyosho'

const { t } = useI18n()

/** Nombre de la compañera (el del cuerpo 3D elegido) */
const companionName = useCompanion().name

// Papel con cruz guía, como el lienzo de dibujo
const paper = 'bg-[#fffdf8] text-[#16234a] ring-1 ring-[#e3d9c6]'
</script>

<template>
  <main class="bg-sky-world min-h-dvh pb-nav">
    <HubHeader ja="漢字" :label="t('kanjiHub.title')" :subtitle="t('kanjiHub.subtitle')" />

    <nav :aria-label="t('kanjiHub.toolsLabel')" class="mx-auto flex max-w-xl flex-col gap-3 px-3">
      <CompanionBubble ja="今日[きょう]はどれを書[か]く？" :sub="t('kanjiHub.bubble')" :name="companionName" tail="none" class="mt-4" />

      <!-- 書く: la herramienta principal -->
      <RouterLink
        to="/draw-kanji"
        class="panel group flex flex-col gap-4 p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <div class="flex items-center gap-4">
          <span
            aria-hidden="true"
            :class="['kanji-paper relative grid size-32 shrink-0 place-items-center rounded-2xl', paper]"
          >
            <span lang="ja" class="font-serif text-[5.5rem] leading-none font-semibold">書</span>
          </span>
          <span class="flex min-w-0 flex-col gap-1">
            <span lang="ja" class="text-[1.75rem] leading-none font-extrabold">書く</span>
            <span class="text-base leading-tight font-extrabold">{{ t('kanjiHub.tools.draw.name') }}</span>
            <span class="text-[0.8125rem] leading-snug text-muted-foreground text-pretty">
              {{ t('kanjiHub.tools.draw.description') }}
            </span>
          </span>
        </div>
        <span class="ribbon ribbon-sky w-full group-active:translate-y-0.5">
          <PenLine class="size-5" :stroke-width="2.25" />
          {{ t('kanjiHub.tools.draw.cta') }}
        </span>
      </RouterLink>

      <div class="grid grid-cols-2 gap-3">
        <!-- 手書き: una frase sobre la línea guía -->
        <RouterLink
          to="/draw-text"
          class="panel flex flex-col gap-3 p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          <span aria-hidden="true" :class="['line-paper relative grid h-24 place-items-center rounded-2xl px-2', paper]">
            <span lang="ja" class="font-serif text-[1.375rem] leading-none font-semibold whitespace-nowrap">
              ありがとう<span class="ml-0.5 inline-block h-6 w-0.5 translate-y-1 bg-[#1667d1]" />
            </span>
          </span>
          <span class="flex flex-1 flex-col gap-0.5 px-0.5">
            <span class="flex items-center justify-between gap-1">
              <span lang="ja" class="text-xl leading-tight font-extrabold">手書き</span>
              <ChevronRight class="size-5 text-muted-foreground" aria-hidden="true" />
            </span>
            <span class="text-sm leading-tight font-extrabold">{{ t('kanjiHub.tools.text.name') }}</span>
            <span class="text-xs leading-snug text-muted-foreground text-pretty">
              {{ t('kanjiHub.tools.text.description') }}
            </span>
          </span>
        </RouterLink>

        <!-- 行書: el glifo en la fuente semicursiva -->
        <RouterLink
          to="/gyosho"
          class="panel flex flex-col gap-3 p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          <span aria-hidden="true" :class="['relative grid h-24 place-items-center overflow-hidden rounded-2xl', paper]">
            <span lang="ja" class="text-[5rem] leading-none" :style="{ fontFamily: GYOSHO_FONT_STACK }">道</span>
          </span>
          <span class="flex flex-1 flex-col gap-0.5 px-0.5">
            <span class="flex items-center justify-between gap-1">
              <span lang="ja" class="text-xl leading-tight font-extrabold">行書</span>
              <ChevronRight class="size-5 text-muted-foreground" aria-hidden="true" />
            </span>
            <span class="text-sm leading-tight font-extrabold">{{ t('kanjiHub.tools.gyosho.name') }}</span>
            <span class="text-xs leading-snug text-muted-foreground text-pretty">
              <i18n-t keypath="kanjiHub.tools.gyosho.description" scope="global">
                <template #gyosho><span lang="ja" class="whitespace-nowrap">行書</span></template>
              </i18n-t>
            </span>
          </span>
        </RouterLink>
      </div>
    </nav>
  </main>
</template>

<style scoped>
/* Cruz guía del lienzo de un kanji */
.kanji-paper {
  background-image:
    linear-gradient(to right, transparent calc(50% - 0.5px), #f0c9c0 calc(50% - 0.5px), #f0c9c0 calc(50% + 0.5px), transparent calc(50% + 0.5px)),
    linear-gradient(to bottom, transparent calc(50% - 0.5px), #f0c9c0 calc(50% - 0.5px), #f0c9c0 calc(50% + 0.5px), transparent calc(50% + 0.5px));
}
/* Línea guía del lienzo de frases */
.line-paper {
  background-image: linear-gradient(to bottom, transparent 68%, #c9def5 68%, #c9def5 calc(68% + 1px), transparent calc(68% + 1px));
}
</style>
