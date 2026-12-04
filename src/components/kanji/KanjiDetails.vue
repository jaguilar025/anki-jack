<script setup>
// Ficha de un kanji (en línea, sin cambiar de vista): orden de trazos, significados, lecturas
// y datos de KANJIDIC2; vocabulario de ejemplo solo para los kanji de N5.
//  - props: data → respuesta de GET /api/kanji-info (server/routes/kanji-info.js)
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Copy } from '@lucide/vue'
import StrokeOrder from './StrokeOrder.vue'
import { useCopy } from '@/composables/useCopy'

const { t } = useI18n()

// --- Copiar el kanji ---
const { copied, copy } = useCopy()
const copyKanji = () => copy(props.data.kanji)

const props = defineProps({
  data: { type: Object, required: true },
})

// JLPT de KANJIDIC2 es la escala antigua (4 = más fácil); equivalencia aproximada con la actual
const JLPT_OLD = { 4: 'N5', 3: 'N4', 2: 'N3–N2', 1: 'N1' }
const GRADE = (g) =>
  g <= 6
    ? t('kanji.details.gradePrimary', { grade: g })
    : g === 8
      ? t('kanji.details.gradeSecondary')
      : g >= 9
        ? t('kanji.details.gradeNames')
        : null

const facts = computed(() => {
  const d = props.data
  return [
    d.strokes && [t('kanji.details.strokes'), d.strokes],
    d.jlptOld && [t('kanji.details.jlpt'), `≈ ${JLPT_OLD[d.jlptOld]}`],
    d.grade && [t('kanji.details.grade'), GRADE(d.grade)],
    d.frequency && [t('kanji.details.frequency'), t('kanji.details.frequencyValue', { rank: d.frequency })],
  ].filter(Boolean)
})
</script>

<template>
  <section class="panel space-y-4 p-4">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
      <StrokeOrder :kanji="data.kanji" class="shrink-0" />

      <div class="min-w-0 flex-1 space-y-3">
        <div>
          <div class="flex items-center gap-2">
            <p lang="ja" class="japanese-text text-5xl leading-none">{{ data.kanji }}</p>
            <button
              type="button"
              :title="copied ? t('kanji.details.copied') : t('kanji.details.copy')"
              class="flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              @click="copyKanji"
            >
              <Check v-if="copied" class="size-5 text-primary" />
              <Copy v-else class="size-5" />
              <span class="sr-only">{{ copied ? t('kanji.details.copied') : t('kanji.details.copy') }}</span>
            </button>
          </div>
          <p class="mt-2 text-lg font-bold">{{ data.meanings.join(', ') || '—' }}</p>
        </div>

        <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <template v-if="data.onyomi.length">
            <dt class="text-muted-foreground">{{ t('kanji.details.on') }}</dt>
            <dd lang="ja" class="japanese-text">{{ data.onyomi.join('、') }}</dd>
          </template>
          <template v-if="data.kunyomi.length">
            <dt class="text-muted-foreground">{{ t('kanji.details.kun') }}</dt>
            <dd lang="ja" class="japanese-text">{{ data.kunyomi.join('、') }}</dd>
          </template>
          <template v-if="data.nanori.length">
            <dt class="text-muted-foreground">{{ t('kanji.details.names') }}</dt>
            <dd lang="ja" class="japanese-text text-muted-foreground">{{ data.nanori.join('、') }}</dd>
          </template>
        </dl>

        <div v-if="facts.length" class="flex flex-wrap gap-1.5">
          <span v-for="[label, value] in facts" :key="label" class="rounded-full bg-secondary px-2.5 py-0.5 text-xs">
            {{ label }}: <strong>{{ value }}</strong>
          </span>
        </div>
      </div>
    </div>

    <div v-if="data.vocabulary?.length" class="space-y-1.5 border-t pt-3">
      <h3 class="text-sm font-extrabold">{{ t('kanji.details.vocabulary') }}</h3>
      <ul class="space-y-1 text-sm">
        <li v-for="(v, i) in data.vocabulary" :key="i" class="flex flex-wrap gap-x-2">
          <span lang="ja" class="japanese-text font-semibold">{{ v.jp }}</span>
          <span class="text-muted-foreground">{{ v.pron }}</span>
          <span>— {{ v.en }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>
