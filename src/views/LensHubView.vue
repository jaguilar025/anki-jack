<script setup>
// Sección Lens: herramientas que trabajan sobre una foto (cámara o galería).
// Cada tarjeta abre el selector directamente y luego la herramienta con esa foto.
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import ImagePicker from '@/components/lens/ImagePicker.vue'
import { useLensStore } from '@/stores/lens'

const router = useRouter()
const { t } = useI18n()
const lens = useLensStore()

const TOOLS = [
  { id: 'furigana', icon: 'ふ', route: '/lens/furigana' },
  { id: 'words', icon: '語', route: '/lens/words' },
  // Herramienta anterior: identifica un kanji y muestra su ficha (N5)
  { id: 'kanji', icon: '漢', route: '/dict-lens', legacy: true },
]

function openTool(tool, file) {
  lens.pendingFile = file
  router.push(tool.route)
}
</script>

<template>
  <div class="min-h-screen bg-black p-3 pb-10 text-foreground sm:p-6">
    <RouterLink to="/main">
      <Button variant="ghost" size="sm" class="text-white hover:bg-white/20">
        <ArrowLeft class="mr-2 h-4 w-4" /> {{ t('common.home') }}
      </Button>
    </RouterLink>

    <div class="mx-auto mt-4 max-w-3xl space-y-2 text-center text-white">
      <h1 class="text-2xl font-bold">Kanji Lens</h1>
      <p class="text-sm text-white/70">{{ t('lens.hubDesc') }}</p>
    </div>

    <div class="mx-auto mt-6 grid max-w-3xl gap-4 sm:grid-cols-2">
      <div v-for="tool in TOOLS" :key="tool.id" class="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <div class="flex items-start gap-3">
          <span class="japanese-text flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-2xl">
            {{ tool.icon }}
          </span>
          <div>
            <h2 class="font-semibold">{{ t(`lens.tools.${tool.id}.title`) }}</h2>
            <p class="text-sm text-muted-foreground">{{ t(`lens.tools.${tool.id}.description`) }}</p>
          </div>
        </div>
        <!-- La herramienta anterior tiene su propia cámara -->
        <Button v-if="tool.legacy" variant="outline" class="mt-auto" @click="router.push(tool.route)">
          {{ t('lens.open') }}
        </Button>
        <ImagePicker v-else class="mt-auto" @pick="openTool(tool, $event)" />
      </div>
    </div>
  </div>
</template>
