<script setup>
// Dos botones: tomar foto con la cámara o elegir una de la galería.
//  - emits: pick(file)
import { useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Camera, Images } from '@lucide/vue'
import { Button } from '@/components/ui/button'

defineProps({
  size: { type: String, default: 'default' },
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
    <Button :size="size" class="flex-1" @click="cameraInput?.click()">
      <Camera class="mr-2 size-4" /> {{ t('lens.camera') }}
    </Button>
    <Button :size="size" variant="outline" class="flex-1" @click="galleryInput?.click()">
      <Images class="mr-2 size-4" /> {{ t('lens.gallery') }}
    </Button>
    <!-- capture="environment": en el celular abre directamente la cámara trasera -->
    <input ref="cameraInput" type="file" accept="image/*" capture="environment" class="hidden" @change="onChange" />
    <input ref="galleryInput" type="file" accept="image/*" class="hidden" @change="onChange" />
  </div>
</template>
