<script setup>
// Carrusel horizontal para elegir la lección (初中級 1 … 15). Se desliza con el dedo, la rueda
// o las flechas; la lección elegida queda resaltada y centrada. Los bordes se desvanecen (las
// tarjetas vecinas asoman sin cortarse en seco) y cada flecha se oculta al llegar a su extremo.
//  - v-model: número de lección (1..15)
//  - details (Boolean): muestra debajo el objetivo de la lección, en japonés y su traducción
import { computed, nextTick, onMounted, useTemplateRef, watch } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { LESSONS, LEVEL_LABEL } from '@/lib/conversationPrompt'

const lesson = defineModel({ type: Number, default: 1 })
defineProps({
  details: { type: Boolean, default: false },
})
const { t, locale } = useI18n()
const current = computed(() => LESSONS.find((l) => l.lesson === lesson.value) ?? LESSONS[0])
const track = useTemplateRef('track')

function centerSelected(behavior = 'smooth') {
  const el = track.value?.querySelector(`[data-lesson="${lesson.value}"]`)
  el?.scrollIntoView({ behavior, inline: 'center', block: 'nearest' })
}

function select(n) {
  lesson.value = Math.min(LESSONS.length, Math.max(1, n))
}

watch(lesson, () => nextTick(() => centerSelected()))
onMounted(() => centerSelected('instant'))

// La rueda vertical del mouse desplaza el carrusel en horizontal
function onWheel(event) {
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
  event.preventDefault()
  track.value.scrollLeft += event.deltaY
}
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center gap-1">
      <!-- En el extremo la flecha se oculta con visibility (sale del foco y del lector, y el hueco
           se mantiene para que el carrusel no salte) -->
      <button
        type="button"
        :title="t('conversation.prev')"
        :aria-label="t('conversation.prev')"
        :class="[
          'grid size-11 shrink-0 place-items-center rounded-full text-foreground outline-none transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring',
          lesson <= 1 && 'invisible',
        ]"
        @click="select(lesson - 1)"
      >
        <ChevronLeft class="size-6" :stroke-width="2.5" />
      </button>

      <div
        ref="track"
        class="lesson-track scrollbar-hide flex flex-1 snap-x snap-mandatory gap-2 overflow-x-auto px-[calc(50%-3.75rem)] py-1.5"
        @wheel="onWheel"
      >
        <button
          v-for="l in LESSONS"
          :key="l.lesson"
          type="button"
          :data-lesson="l.lesson"
          :aria-pressed="l.lesson === lesson"
          :aria-label="locale === 'ja' ? undefined : `${t('conversation.level')} ${l.lesson}: ${t(`conversation.lessons.${l.lesson}.title`)}`"
          :class="[
            'flex w-[7.5rem] shrink-0 snap-center flex-col items-center rounded-2xl border-2 px-2 py-2 text-center outline-none transition-[transform,background-color,border-color,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:ring-2 focus-visible:ring-ring',
            l.lesson === lesson
              ? 'scale-105 border-primary bg-primary/12 text-foreground'
              : 'border-border bg-background/60 text-foreground/75 hover:text-foreground',
          ]"
          @click="select(l.lesson)"
        >
          <span lang="ja" class="text-xs font-bold text-muted-foreground">{{ LEVEL_LABEL }}</span>
          <span class="text-2xl leading-tight font-extrabold tabular-nums">{{ l.lesson }}</span>
          <!-- Hasta dos líneas, cortando por frases (auto-phrase): los títulos largos no se parten a mitad de palabra -->
          <span lang="ja" class="japanese-text line-clamp-2 min-h-[2lh] text-[0.6875rem] leading-snug [word-break:auto-phrase]">{{ l.title }}</span>
        </button>
      </div>

      <button
        type="button"
        :title="t('conversation.next')"
        :aria-label="t('conversation.next')"
        :class="[
          'grid size-11 shrink-0 place-items-center rounded-full text-foreground outline-none transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring',
          lesson >= LESSONS.length && 'invisible',
        ]"
        @click="select(lesson + 1)"
      >
        <ChevronRight class="size-6" :stroke-width="2.5" />
      </button>
    </div>

    <!-- Objetivo de la lección: japonés primero; debajo, nivel + título + objetivo en el idioma de la interfaz -->
    <div v-if="details" class="px-1 text-center text-xs leading-snug text-pretty">
      <p lang="ja" class="japanese-text">{{ current.goal }}</p>
      <p v-if="locale !== 'ja'" class="mt-1 text-muted-foreground">
        <span class="font-bold">{{ t('conversation.level') }} {{ current.lesson }} · {{ t(`conversation.lessons.${current.lesson}.title`) }}.</span>
        {{ t(`conversation.lessons.${current.lesson}.goal`) }}
      </p>
    </div>
  </div>
</template>

<style scoped>
/* Las tarjetas vecinas se desvanecen hacia los bordes en vez de cortarse a mitad de palabra
   (la máscara solo usa la opacidad: cualquier color opaco sirve) */
.lesson-track {
  mask-image: linear-gradient(90deg, transparent, var(--navy) 22%, var(--navy) 78%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, var(--navy) 22%, var(--navy) 78%, transparent);
}
</style>
