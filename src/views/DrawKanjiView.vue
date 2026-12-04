<script setup>
// Dibuja un kanji: reconocimiento por trazos (Google, sin IA) en vivo mientras escribes.
// Los candidatos aparecen tras cada trazo; al elegir uno su ficha se muestra debajo, en la misma
// vista, para poder probar otro candidato sin perder el dibujo.
import { nextTick, ref } from 'vue'
import { ExternalLink, Loader2 } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import DrawingCanvas from '@/components/DrawingCanvas.vue'
import KanjiDetails from '@/components/kanji/KanjiDetails.vue'
import { recognizeKanji } from '@/lib/handwriting'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const canvas = ref(null)
const details = ref(null)
const candidates = ref([])
const recognizing = ref(false)
/** Clave i18n del error mostrado (se traduce en la plantilla para seguir el idioma) */
const error = ref('')
/** Ficha del kanji elegido (respuesta de /api/kanji-info) */
const kanjiResult = ref(null)
/** Kanji elegido que no está en el diccionario */
const missing = ref('')
const loadingInfo = ref('')

let controller = null

async function onStrokes(strokes) {
  error.value = ''
  controller?.abort() // solo importa la respuesta del último trazo
  if (!strokes.length) {
    // Lienzo limpio: empezar de cero
    candidates.value = []
    kanjiResult.value = null
    missing.value = ''
    recognizing.value = false
    return
  }
  controller = new AbortController()
  recognizing.value = true
  try {
    candidates.value = await recognizeKanji(strokes, { signal: controller.signal })
    recognizing.value = false
  } catch (err) {
    if (err.name === 'AbortError') return
    console.error('Error al reconocer:', err)
    error.value = 'kanji.draw.errors.recognize'
    recognizing.value = false
  }
}

async function selectKanji(kanji) {
  missing.value = ''
  loadingInfo.value = kanji
  try {
    const res = await fetch(`/api/kanji-info?k=${encodeURIComponent(kanji)}`)
    if (res.status === 404) {
      kanjiResult.value = null
      missing.value = kanji
      return
    }
    if (!res.ok) throw new Error(`Error ${res.status}`)
    kanjiResult.value = (await res.json()).kanji
    await nextTick()
    details.value?.$el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  } catch (err) {
    console.error('Error al cargar la ficha:', err)
    error.value = 'kanji.draw.errors.info'
  } finally {
    loadingInfo.value = ''
  }
}

</script>

<template>
  <div class="bg-sky-world flex min-h-dvh flex-col pb-[max(1rem,env(safe-area-inset-bottom))]">
    <AppHeader :title="t('kanji.draw.title')" back="/kanji" />

    <!-- Mismo esquema que 手書き: la pista arriba y el panel del lienzo apoyado abajo, con la acción
         (aquí, los candidatos) al final, al alcance del pulgar -->
    <main class="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3 px-3">
      <p class="panel px-4 py-3 text-[0.8125rem] leading-snug text-pretty">{{ t('kanji.draw.hint') }}</p>
      <section class="panel mt-auto flex flex-col items-center gap-4 p-3 sm:p-4">
        <DrawingCanvas ref="canvas" @strokes-change="onStrokes" />

        <!-- Candidatos -->
        <div class="w-full max-w-[420px] space-y-2">
          <h2 class="flex min-h-5 items-center gap-2 text-sm font-extrabold">
            {{ t('kanji.draw.candidates') }}
            <Loader2 v-if="recognizing" class="size-4 animate-spin text-primary" />
          </h2>
          <div class="flex min-h-14 flex-wrap gap-2">
            <button
              v-for="kanji in candidates"
              :key="kanji"
              type="button"
              lang="ja"
              :disabled="Boolean(loadingInfo)"
              :class="[
                'japanese-text flex size-14 items-center justify-center rounded-2xl bg-white text-3xl text-[#16234a] ring-1 ring-border transition hover:ring-2 hover:ring-primary focus-visible:ring-3 focus-visible:ring-ring outline-none disabled:opacity-50 dark:bg-[#eef5ff]',
                (kanjiResult?.kanji === kanji || missing === kanji) && 'ring-3 ring-primary',
              ]"
              :title="t('kanji.draw.view', { kanji })"
              @click="selectKanji(kanji)"
            >
              <Loader2 v-if="loadingInfo === kanji" class="size-5 animate-spin" />
              <template v-else>{{ kanji }}</template>
            </button>
            <p v-if="!candidates.length && !recognizing" class="self-center text-sm text-muted-foreground">
              {{ t('kanji.draw.empty') }}
            </p>
          </div>

          <p v-if="missing" class="rounded-2xl bg-secondary p-3 text-sm">
            <span lang="ja" class="japanese-text text-lg">{{ missing }}</span> {{ t('kanji.draw.missing') }}
            <a
              :href="`https://jisho.org/search/${encodeURIComponent(missing)}%20%23kanji`"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center gap-1 font-bold text-primary underline underline-offset-4"
            >
              {{ t('kanji.draw.viewInJisho') }} <ExternalLink class="size-3.5" />
            </a>
          </p>
          <p v-if="error" role="alert" class="text-sm font-bold text-destructive">{{ t(error) }}</p>
        </div>
      </section>

      <!-- Ficha del kanji elegido -->
      <KanjiDetails v-if="kanjiResult" ref="details" :data="kanjiResult" />
    </main>
  </div>
</template>
