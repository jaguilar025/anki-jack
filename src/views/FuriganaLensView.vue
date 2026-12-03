<script setup>
// Lens · Furigana: foto de un texto japonés → el mismo texto encima, en su posición, con
// furigana sobre los kanji y seleccionable. OCR: Google Cloud Vision; lecturas: kuromoji
// (server/routes/lens.js).
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocalStorage } from '@vueuse/core'
import { ArrowLeft, Check, Copy, Loader2, ZoomIn, ZoomOut } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import ImagePicker from '@/components/lens/ImagePicker.vue'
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
  <div class="min-h-screen bg-black pb-10 text-white">
    <div class="flex items-center justify-between gap-2 p-2">
      <RouterLink to="/lens">
        <Button variant="ghost" size="sm" class="text-white hover:bg-white/20">
          <ArrowLeft class="mr-2 h-4 w-4" /> Kanji Lens
        </Button>
      </RouterLink>
      <h1 class="font-semibold">{{ t('lens.tools.furigana.title') }}</h1>
      <span class="w-20" />
    </div>

    <!-- Sin foto todavía -->
    <div v-if="status === 'idle'" class="mx-auto mt-10 max-w-md space-y-4 px-4 text-center">
      <p class="text-sm text-white/70">{{ t('lens.tools.furigana.description') }}</p>
      <ImagePicker size="lg" @pick="process" />
    </div>

    <template v-else>
      <!-- Controles -->
      <div v-if="status === 'ready'" class="sticky top-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 bg-black/80 px-3 py-2 text-sm backdrop-blur">
        <label class="flex items-center gap-2">
          <Switch v-model="showFurigana" /> {{ t('lens.furigana') }}
        </label>
        <label class="flex items-center gap-2">
          <Switch v-model="clean" /> {{ t('lens.clean') }}
        </label>
        <div class="flex items-center gap-1">
          <button
            type="button"
            :title="t('lens.zoomOut')"
            :disabled="zoomIndex === 0"
            class="flex size-8 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-30"
            @click="zoomIndex--"
          >
            <ZoomOut class="size-4" />
          </button>
          <span class="w-8 text-center tabular-nums">{{ ZOOMS[zoomIndex] }}×</span>
          <button
            type="button"
            :title="t('lens.zoomIn')"
            :disabled="zoomIndex === ZOOMS.length - 1"
            class="flex size-8 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-30"
            @click="zoomIndex++"
          >
            <ZoomIn class="size-4" />
          </button>
        </div>
        <Button size="sm" variant="secondary" class="ml-auto" @click="copy(data.text)">
          <Check v-if="copied" class="mr-1.5 size-4 text-green-500" />
          <Copy v-else class="mr-1.5 size-4" />
          {{ copied ? t('lens.copied') : t('lens.copyAll') }}
        </Button>
      </div>

      <!-- Imagen con el texto superpuesto (con zoom: se desplaza en ambos sentidos) -->
      <div class="relative overflow-auto">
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

        <div v-if="status === 'processing'" class="absolute inset-0 flex items-center justify-center">
          <div class="flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm">
            <Loader2 class="size-4 animate-spin" /> {{ t('lens.processing') }}
          </div>
        </div>
      </div>

      <div v-if="status === 'error'" class="mx-auto mt-4 max-w-md space-y-1 px-4 text-center">
        <p class="text-sm text-red-400">{{ t(errorKey) }}</p>
        <p v-if="errorDetail" class="text-xs text-white/50">{{ errorDetail }}</p>
      </div>

      <!-- Otra foto -->
      <div v-if="status !== 'processing'" class="mx-auto mt-4 max-w-md px-4">
        <ImagePicker @pick="process" />
      </div>
    </template>
  </div>
</template>
