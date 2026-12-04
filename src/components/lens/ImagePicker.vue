<script setup>
// Dos acciones: hacer una foto con la cámara (principal) o elegir una de la galería.
//  - props: tool (nombre de la herramienta, para las etiquetas accesibles), compact (botones más bajos)
//  - emits: pick(file)
import { useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Camera, Images } from '@lucide/vue'

defineProps({
  tool: { type: String, default: '' },
  compact: { type: Boolean, default: false },
})
const emit = defineEmits(['pick'])
const { t } = useI18n()
const cameraInput = useTemplateRef('cameraInput')
const galleryInput = useTemplateRef('galleryInput')

function onChange(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (file) emit('pick', file)
}
</script>

<template>
  <div class="flex gap-2">
    <button
      type="button"
      :class="['ribbon ribbon-sky flex-[1.5] px-4', compact && 'min-h-12']"
      :aria-label="tool ? t('lens.cameraFor', { tool }) : undefined"
      @click="cameraInput?.click()"
    >
      <Camera class="size-5 shrink-0" :stroke-width="2.25" />
      <span class="truncate">{{ t('lens.camera') }}</span>
    </button>
    <button
      type="button"
      :class="[
        'inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white/85 px-4 text-sm font-extrabold text-foreground ring-1 ring-border transition-colors outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-ring active:translate-y-px dark:bg-white/10 dark:hover:bg-white/15',
        compact ? 'min-h-12' : 'min-h-[3.25rem]',
      ]"
      :aria-label="tool ? t('lens.galleryFor', { tool }) : undefined"
      @click="galleryInput?.click()"
    >
      <Images class="size-5 shrink-0" />
      <span class="truncate">{{ t('lens.gallery') }}</span>
    </button>
    <!-- capture="environment": en el celular abre directamente la cámara trasera -->
    <input ref="cameraInput" type="file" accept="image/*" capture="environment" class="hidden" @change="onChange" />
    <input ref="galleryInput" type="file" accept="image/*" class="hidden" @change="onChange" />
  </div>
</template>
