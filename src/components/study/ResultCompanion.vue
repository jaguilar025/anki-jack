<script setup>
// La compañera en pequeño en el resultado de la ronda: reacciona a la nota con una emoción.
// Solo se monta si su modelo ya está en el dispositivo (no lanza descargas aquí); mientras
// carga, o si falla, el hueco se queda vacío en vez de enseñar avisos. El escenario WebGL se
// desmonta con el resultado (este componente vive dentro de él).
//  - props: stars (0–3), perfect (sin fallos)
import { defineAsyncComponent, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import AvatarStage from '@/components/avatar/AvatarStage.vue'
import { useAvatarModel } from '@/composables/useAvatarModel'

const Live2DStage = defineAsyncComponent(() => import('@/components/avatar/Live2DStage.vue'))

const props = defineProps({
  stars: { type: Number, required: true },
  perfect: { type: Boolean, default: false },
})

const { model, settings } = useAvatarModel()
const stage = useTemplateRef('stage')

// La nota → emoción: alegría que crece con las estrellas; con cero, un "ánimo" triste suave
function reaction() {
  if (props.perfect) return ['happy', { intensity: 1, resetAfter: 4000 }]
  if (props.stars >= 2) return ['happy', { intensity: 0.8, resetAfter: 3000 }]
  if (props.stars === 1) return ['relaxed', { intensity: 0.7, resetAfter: 3000 }]
  return ['sad', { intensity: 0.5, resetAfter: 2500 }]
}

// El escenario no avisa de cuándo está listo: se reacciona tras darle tiempo a cargar
let timer = null
watch(
  stage,
  (s) => {
    clearTimeout(timer)
    if (!s) return
    timer = setTimeout(() => stage.value?.setEmotion?.(...reaction()), 1400)
  },
  { immediate: true },
)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <!-- Sin avisos de carga/error del escenario: en el resultado sobran -->
  <div class="pointer-events-auto relative h-full w-full [&>div>div.pointer-events-none]:hidden" aria-hidden="true">
    <AvatarStage
      v-if="model?.format === 'vrm'"
      ref="stage"
      :model-url="model.url"
      :lighting="settings.vrmLighting"
    />
    <Live2DStage
      v-else-if="model?.format === 'live2d'"
      ref="stage"
      :source="model.blob"
      :look="settings.live2dLook"
    />
  </div>
</template>
