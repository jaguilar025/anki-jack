<script setup>
// レンズ: herramientas que trabajan sobre una foto. Solo la principal (furigana) lleva aquí la
// cinta "Hacer foto" (abre la cámara trasera directamente) y "Galería"; la foto elegida pasa a la
// herramienta por el store de Lens (el selector de archivos solo se puede abrir desde un toque del
// usuario). Las otras dos son filas que abren su herramienta, donde se elige cámara o galería:
// así la pantalla tiene una sola acción principal.
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ChevronRight } from '@lucide/vue'
import ImagePicker from '@/components/lens/ImagePicker.vue'
import LensToolVisual from '@/components/lens/LensToolVisual.vue'
import HubHeader from '@/components/shell/HubHeader.vue'
import { useLensStore } from '@/stores/lens'

const router = useRouter()
const { t } = useI18n()
const lens = useLensStore()

// El orden es el de uso: leer un cartel o un menú es lo más común
const tools = computed(() =>
  ['furigana', 'words', 'kanji'].map((id) => ({
    id,
    route: { furigana: '/lens/furigana', words: '/lens/words', kanji: '/dict-lens' }[id],
    title: t(`lens.tools.${id}.title`),
    // Placa corta en japonés sobre la muestra (cabe en cualquier idioma)
    plate: { furigana: 'ふりがな', words: '単語', kanji: '漢字' }[id],
    task: t(`lens.tools.${id}.task`),
    description: t(`lens.tools.${id}.description`),
    note: id === 'kanji' ? t('lens.tools.kanji.note') : '',
  })),
)

const lead = computed(() => tools.value[0])
const others = computed(() => tools.value.slice(1))

function openTool(tool, file) {
  lens.pendingFile = file
  router.push(tool.route)
}
</script>

<template>
  <main class="bg-sky-world min-h-dvh pb-nav">
    <HubHeader ja="レンズ" :label="t('lens.title')" :subtitle="t('lens.subtitle')" />

    <!-- Escala de tipo de la pantalla (pasos ≥1,25): texto 13 px → filas 17 px → principal 22 px -->
    <div :aria-label="t('lens.hubLabel')" role="group" class="mx-auto flex max-w-xl flex-col gap-3 px-3">
      <!-- La herramienta principal: leer carteles y menús con furigana -->
      <section class="panel flex flex-col gap-3 p-3.5" :aria-labelledby="`tool-${lead.id}`">
        <LensToolVisual :tool="lead.id" :label="lead.plate" large />
        <div>
          <h2 :id="`tool-${lead.id}`" class="text-[1.375rem] leading-tight font-extrabold text-balance">{{ lead.task }}</h2>
          <p class="mt-1.5 text-[0.8125rem] leading-snug text-muted-foreground text-pretty">{{ lead.description }}</p>
        </div>
        <ImagePicker :tool="lead.title" @pick="openTool(lead, $event)" />
      </section>

      <!-- Las otras dos: filas que abren su herramienta (allí se elige cámara o galería) -->
      <ul class="panel flex flex-col divide-y divide-border overflow-hidden">
        <li v-for="tool in others" :key="tool.id">
          <RouterLink
            :to="tool.route"
            class="flex items-center gap-3.5 p-3.5 transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-accent"
          >
            <LensToolVisual :tool="tool.id" :label="tool.plate" />
            <div class="min-w-0 flex-1">
              <h2 class="text-[1.0625rem] leading-snug font-extrabold text-pretty">{{ tool.task }}</h2>
              <p class="mt-1 text-[0.8125rem] leading-snug text-muted-foreground text-pretty">{{ tool.description }}</p>
              <p v-if="tool.note" class="mt-1 text-[0.8125rem] leading-snug font-bold text-muted-foreground">{{ tool.note }}</p>
            </div>
            <ChevronRight class="size-5 shrink-0 text-primary" :stroke-width="2.5" aria-hidden="true" />
          </RouterLink>
        </li>
      </ul>
    </div>
  </main>
</template>
