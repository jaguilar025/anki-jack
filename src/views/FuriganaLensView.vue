<script setup>
// Lens · Furigana: foto de un texto japonés → el mismo texto encima, en su posición, con
// furigana sobre los kanji y seleccionable. OCR: Google Cloud Vision; lecturas: kuromoji
// (server/routes/lens.js).
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocalStorage } from '@vueuse/core'
import { Check, Copy, Loader2, ZoomIn, ZoomOut } from '@lucide/vue'
import { Switch } from '@/components/ui/switch'
import AppHeader from '@/components/shell/AppHeader.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import ImagePicker from '@/components/lens/ImagePicker.vue'
import LensToolVisual from '@/components/lens/LensToolVisual.vue'
import FuriganaOverlay from '@/components/lens/FuriganaOverlay.vue'
import { useLensScan } from '@/composables/useLensScan'
import { useCopy } from '@/composables/useCopy'
import { useLensStore } from '@/stores/lens'

const { t } = useI18n()
const lens = useLensStore()
const { copied, copy } = useCopy()

const { imageUrl, data, status, errorKey, errorDetail, scan } = useLensScan()

const showFurigana = useLocalStorage('lens-show-furigana', true)
const clean = useLocalStorage('lens-clean-text', false)
const ZOOMS = [1, 1.5, 2, 3]
const zoomIndex = ref(0)

const iconButton =
  'flex size-11 items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35'

function process(file) {
  zoomIndex.value = 0
  return scan(file)
}

onMounted(() => {
  // Foto elegida en la sección Lens
  const file = lens.take()
  if (file) process(file)
})
</script>

<template>
  <div class="bg-sky-world min-h-dvh pb-[max(2rem,env(safe-area-inset-bottom))]">
    <AppHeader :title="t('lens.tools.furigana.title')" :subtitle="t('lens.tools.furigana.task')" back="/lens" />

    <main class="mx-auto max-w-3xl space-y-3 px-2 sm:px-3">
      <!-- Sin foto todavía -->
      <section v-if="status === 'idle'" class="panel space-y-4 p-4">
        <LensToolVisual tool="furigana" large />
        <p class="text-sm leading-snug text-pretty">{{ t('lens.tools.furigana.description') }}</p>
        <ImagePicker :tool="t('lens.tools.furigana.title')" @pick="process" />
      </section>

      <template v-else>
        <!-- Controles (fijos bajo el encabezado al desplazar la foto) -->
        <div
          v-if="status === 'ready'"
          class="panel sticky z-20 flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1 text-sm font-bold"
          :style="{ top: 'calc(max(0.75rem, env(safe-area-inset-top)) + 4rem)' }"
        >
          <label class="flex min-h-11 cursor-pointer items-center gap-2">
            <Switch v-model="showFurigana" /> {{ t('lens.furigana') }}
          </label>
          <label class="flex min-h-11 cursor-pointer items-center gap-2">
            <Switch v-model="clean" /> {{ t('lens.clean') }}
          </label>
          <div class="flex items-center">
            <button type="button" :aria-label="t('lens.zoomOut')" :disabled="zoomIndex === 0" :class="iconButton" @click="zoomIndex--">
              <ZoomOut class="size-5" />
            </button>
            <span class="w-8 text-center tabular-nums">{{ ZOOMS[zoomIndex] }}×</span>
            <button
              type="button"
              :aria-label="t('lens.zoomIn')"
              :disabled="zoomIndex === ZOOMS.length - 1"
              :class="iconButton"
              @click="zoomIndex++"
            >
              <ZoomIn class="size-5" />
            </button>
          </div>
          <button
            type="button"
            class="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full bg-secondary px-4 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            @click="copy(data.text)"
          >
            <Check v-if="copied" class="size-4 text-primary" />
            <Copy v-else class="size-4" />
            {{ copied ? t('lens.copied') : t('lens.copyAll') }}
          </button>
        </div>

        <!-- Imagen con el texto superpuesto (con zoom: se desplaza en ambos sentidos) -->
        <div class="panel relative p-1.5">
          <div class="overflow-auto rounded-2xl" lang="ja">
            <div :style="{ width: `${ZOOMS[zoomIndex] * 100}%` }" class="mx-auto max-w-none">
              <FuriganaOverlay
                v-if="status === 'ready'"
                :src="imageUrl"
                :data="data"
                :show-furigana="showFurigana"
                :clean="clean"
              />
              <img v-else-if="imageUrl" :src="imageUrl" alt="" class="block w-full opacity-60" />
            </div>
          </div>

          <div v-if="status === 'processing'" class="absolute inset-0 flex items-center justify-center">
            <p class="panel flex items-center gap-2 px-4 py-2.5 text-sm font-bold" role="status">
              <Loader2 class="size-4 animate-spin text-primary" /> {{ t('lens.processing') }}
            </p>
          </div>
        </div>

        <div v-if="status === 'error'" role="alert">
          <CompanionBubble ja="うまく読めなかった…" :sub="t(errorKey)" tail="none" />
          <p v-if="errorDetail" class="mt-1.5 px-2 text-xs text-muted-foreground">{{ errorDetail }}</p>
        </div>

        <!-- Otra foto -->
        <section v-if="status !== 'processing'" class="panel p-3">
          <ImagePicker :tool="t('lens.tools.furigana.title')" compact @pick="process" />
        </section>
      </template>
    </main>
  </div>
</template>
