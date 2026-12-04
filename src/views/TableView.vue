<script setup>
// Tabla de una lista ("Ver lista"): todas sus palabras con audio, japonés y traducción.
// Kanji y kana van en una sola columna: la lectura en kana encima del kanji, alineadas a la izquierda.
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { motion } from 'motion-v'
import { Volume2, Play } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import { useCategoriesStore } from '@/stores/categories'
import { useVoiceStore } from '@/stores/voice'
import { usePracticeStore } from '@/stores/practice'
import { useAudio } from '@/composables/useAudio'
import { Characters } from '@/data/voicevox-characters'
import { useLocalStorage } from '@vueuse/core'
import { listLabel, translationLang } from '@/components/words/vocab'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const categoriesStore = useCategoriesStore()
const practice = usePracticeStore()

const categoryParam = computed(() => {
  const q = route.query.category
  return (Array.isArray(q) ? q[0] : q) || null
})

// Columnas visibles: configuración propia de la lista (independiente de la de práctica, que
// limita lo que se ve según el idioma de respuesta). Se guarda entre visitas.
const columns = useLocalStorage(
  'table-columns',
  { audio: true, kanji: true, furigana: true, english: true },
  { mergeDefaults: true },
)
// Siempre queda al menos una columna de contenido (kanji, kana o traducción)
const CONTENT = ['kanji', 'furigana', 'english']
const isLastContent = (key) => CONTENT.includes(key) && columns.value[key] && CONTENT.filter((k) => columns.value[k]).length === 1
function toggleColumn(key) {
  if (isLastContent(key)) return
  columns.value = { ...columns.value, [key]: !columns.value[key] }
}
const columnToggles = computed(() => [
  { key: 'audio', label: t('study.table.audio') },
  { key: 'kanji', label: t('study.table.kanji') },
  { key: 'furigana', label: t('study.table.kana') },
  { key: 'english', label: translationHeader.value },
])

/** Hay columna de japonés si se ve el kanji, el kana o ambos */
const showJapanese = computed(() => columns.value.kanji || columns.value.furigana)
const japaneseHeader = computed(() => {
  const { kanji, furigana } = columns.value
  if (kanji && furigana) return t('study.table.japanese')
  return kanji ? t('study.table.kanji') : t('study.table.kana')
})
// Palabras solo en kana (メンバー): la lectura sería igual, no se repite encima
const kanaOnly = (word) => word.japanese_basic === word.japanese_advance

const words = computed(() => {
  if (!categoryParam.value) return []
  return categoriesStore.allCategories[categoryParam.value] || []
})

// La columna de traducción se titula con su idioma real (inglés en las listas del curso)
const translationHeader = computed(() => {
  const lang = translationLang(words.value)
  return lang ? t(`words.lang.${lang}`) : t('study.table.translation')
})

// Si falta la categoría o no existe, volver a Palabras
watch(
  [categoryParam, () => categoriesStore.allCategories],
  () => {
    if (!categoryParam.value || !categoriesStore.allCategories[categoryParam.value]) {
      router.push('/words')
    }
  },
  { immediate: true },
)

// --- Audio de cada palabra (con el personaje elegido, como en las tarjetas de estudio) ---
const voiceStore = useVoiceStore()
const speaker = computed(
  () => (voiceStore.character?.id_style_default ?? Characters[0].styles[0].id).toString(),
)
const { playAudio, stopAllAudio, isSpeaking } = useAudio()
const playingIndex = ref(null)

async function playWord(word, index) {
  playingIndex.value = index
  try {
    await playAudio(word.japanese_basic, speaker.value)
  } catch (error) {
    console.error('Error al reproducir la palabra:', error)
  }
}

const canStudy = computed(() => practice.selectedShow.length > 0)
function study() {
  if (!categoryParam.value || !canStudy.value) return
  stopAllAudio()
  practice.lastCategory = categoryParam.value
  router.push(practice.studyRoute(categoryParam.value))
}
</script>

<template>
  <main class="bg-sky-world min-h-dvh">
    <AppHeader
      :title="categoryParam ? listLabel(categoryParam, t) : ''"
      :subtitle="t('study.table.count', { n: words.length }, words.length)"
      back="/words"
    >
      <template #actions>
        <button
          type="button"
          class="ribbon h-11 min-h-11 px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          :disabled="!canStudy"
          :aria-label="t('study.table.study')"
          @click="study"
        >
          <Play class="size-4" fill="currentColor" :stroke-width="0" aria-hidden="true" />
          {{ t('words.cta.go') }}
        </button>
      </template>
    </AppHeader>

    <motion.div
      :initial="{ opacity: 0, y: 10 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }"
      class="mx-auto w-full max-w-3xl px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
    >
      <!-- Qué columnas se ven (configuración propia de la lista) -->
      <div class="mb-3 flex flex-wrap items-center gap-1.5" role="group" :aria-label="t('study.table.columns')">
        <button
          v-for="col in columnToggles"
          :key="col.key"
          type="button"
          :aria-pressed="columns[col.key]"
          :disabled="isLastContent(col.key)"
          :class="[
            'min-h-11 rounded-full border-2 px-3.5 text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed',
            columns[col.key]
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-[var(--panel)] text-muted-foreground hover:text-foreground',
          ]"
          @click="toggleColumn(col.key)"
        >
          {{ col.label }}
        </button>
      </div>

      <!-- Cada fila queda en una línea; si no cabe, la tabla se desplaza en horizontal -->
      <div class="panel overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="border-b border-border text-xs font-extrabold text-muted-foreground">
              <th v-if="columns.audio" scope="col" class="w-12 py-2.5 pl-2"><span class="sr-only">{{ t('study.table.audio') }}</span></th>
              <th v-if="showJapanese" scope="col" class="px-3 py-2.5 whitespace-nowrap">{{ japaneseHeader }}</th>
              <th v-if="columns.english" scope="col" class="w-full px-3 py-2.5">{{ translationHeader }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/70">
            <tr v-for="(word, i) in words" :key="`${word.japanese_basic}-${i}`" class="hover:bg-primary/5">
              <td v-if="columns.audio" class="py-0.5 pl-1">
                <button
                  type="button"
                  class="grid size-11 place-items-center rounded-full text-primary outline-none hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring"
                  :aria-label="t('study.table.listen', { word: word.japanese_basic })"
                  @click="playWord(word, i)"
                >
                  <Volume2
                    :class="['size-5', isSpeaking && playingIndex === i ? 'animate-pulse' : '']"
                    :stroke-width="2.25"
                  />
                </button>
              </td>
              <!-- Todo lo que se estudia va en Mincho (DESIGN.md, Two Scripts Rule): el kanji y su
                   lectura encima comparten familia y tinta; la lectura solo baja de tamaño y de tono.
                   Sin kana encima, se deja el mismo hueco arriba para que las filas no salten -->
              <td v-if="showJapanese" lang="ja" class="japanese-text px-3 py-1.5 whitespace-nowrap text-foreground">
                <!-- Lectura encima del kanji, ambos alineados a la izquierda (un <ruby> la centraría) -->
                <span v-if="columns.kanji && columns.furigana && !kanaOnly(word)" class="flex flex-col items-start">
                  <span class="text-xs leading-none text-foreground/70 dark:font-semibold">{{ word.japanese_basic }}</span>
                  <span class="text-xl leading-snug">{{ word.japanese_advance }}</span>
                </span>
                <span v-else class="block text-xl leading-snug" :class="columns.kanji && columns.furigana && 'pt-3'">{{ columns.kanji ? word.japanese_advance : word.japanese_basic }}</span>
              </td>
              <td v-if="columns.english" class="px-3 py-2 text-sm font-bold whitespace-nowrap text-muted-foreground">{{ word.spanish ?? word.english }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </motion.div>
  </main>
</template>
