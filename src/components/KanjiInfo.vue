<script setup>
import { useI18n } from 'vue-i18n'
import { Camera } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'

const { t } = useI18n()

/**
 * Ficha de un kanji (resultado de Lens · Identificar kanji).
 * Props:
 *  - kanjiResult: {
 *      code: String, kanji: String, onyomi: String, kunyomi: String,
 *      meaning: String, url: String, gif: String, strokes: Number,
 *      vocabulary: [{ jp: String, pron: String, en: String }]
 *    }
 * Emits: new-search() — botón "Otra foto"
 */
defineProps({
  kanjiResult: { type: Object, required: true },
})

defineEmits(['new-search'])
</script>

<template>
  <div class="bg-sky-world min-h-dvh pb-[max(2rem,env(safe-area-inset-bottom))]">
    <AppHeader :title="t('lens.tools.kanji.title')" :subtitle="t('lens.tools.kanji.task')" back="/lens" />

    <main class="mx-auto flex max-w-md flex-col gap-3 px-3">
      <section class="panel space-y-4 p-4">
        <div class="flex items-center gap-4">
          <!-- Animación del orden de trazos (GIF de fondo blanco) -->
          <img
            v-if="kanjiResult.gif"
            :src="kanjiResult.gif"
            :alt="t('kanji.info.strokeOrderAlt', { kanji: kanjiResult.kanji })"
            width="128"
            height="128"
            class="size-32 shrink-0 rounded-2xl bg-white object-contain ring-1 ring-[#e3d9c6]"
          />
          <div class="min-w-0 space-y-1">
            <p lang="ja" class="japanese-text text-6xl leading-none">{{ kanjiResult.kanji }}</p>
            <p class="text-lg leading-snug font-extrabold">{{ kanjiResult.meaning }}</p>
            <p class="text-xs font-bold text-muted-foreground">{{ t('kanji.info.strokes', { count: kanjiResult.strokes }) }}</p>
          </div>
        </div>

        <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt class="font-bold text-muted-foreground">{{ t('kanji.details.on') }}</dt>
          <dd>{{ kanjiResult.onyomi || '—' }}</dd>
          <dt class="font-bold text-muted-foreground">{{ t('kanji.details.kun') }}</dt>
          <dd>{{ kanjiResult.kunyomi || '—' }}</dd>
        </dl>

        <div v-if="kanjiResult.vocabulary?.length" class="border-t border-border pt-3">
          <h2 class="mb-1 text-sm font-extrabold">{{ t('kanji.details.vocabulary') }}</h2>
          <ul class="divide-y divide-border">
            <li v-for="(word, index) in kanjiResult.vocabulary" :key="index" class="flex flex-wrap items-baseline gap-x-2 py-2">
              <span lang="ja" class="japanese-text text-lg font-semibold">{{ word.jp }}</span>
              <!-- Lectura en rōmaji (datos de N5) -->
              <span class="text-sm text-muted-foreground">{{ word.pron }}</span>
              <span class="w-full text-sm">{{ word.en }}</span>
            </li>
          </ul>
        </div>
      </section>

      <button type="button" class="ribbon ribbon-sky w-full" @click="$emit('new-search')">
        <Camera class="size-5" :stroke-width="2.25" /> {{ t('kanji.info.newCapture') }}
      </button>
    </main>
  </div>
</template>
