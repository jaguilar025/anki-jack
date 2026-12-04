<script setup>
// Historial de la conversación en un panel flotante sobre el avatar.
import { nextTick, onMounted, useTemplateRef, watch } from 'vue'
import { X } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import MessageBubble from '@/components/MessageBubble.vue'

const props = defineProps({
  messages: { type: Array, required: true },
  character: { type: Object, required: true },
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

const { t } = useI18n()
const list = useTemplateRef('list')

function scrollToBottom(behavior = 'smooth') {
  nextTick(() => list.value?.scrollTo({ top: list.value.scrollHeight, behavior }))
}

watch(() => [props.messages.length, props.loading], () => scrollToBottom())
onMounted(() => scrollToBottom('instant'))
</script>

<template>
  <aside class="glass flex flex-col overflow-hidden rounded-3xl">
    <header class="flex items-center justify-between border-b border-foreground/10 px-4 py-3">
      <h2 class="font-bold"><span lang="ja">会話ログ</span> <span class="text-sm font-normal text-muted-foreground">({{ t('avatar.log.title') }})</span></h2>
      <button
        type="button"
        :title="$t('common.close')"
        :aria-label="$t('common.close')"
        class="-mr-2 grid size-11 place-items-center rounded-full hover:bg-foreground/10"
        @click="emit('close')"
      >
        <X class="size-4" />
      </button>
    </header>

    <div ref="list" class="flex-1 space-y-3 overflow-y-auto p-4">
      <p v-if="!messages.length" class="py-8 text-center text-sm text-muted-foreground">
        {{ t('avatar.log.empty') }}
      </p>
      <MessageBubble
        v-for="(message, index) in messages"
        :key="index"
        :message="message"
        :character="character"
      />
      <div v-if="loading" class="flex gap-1.5 px-1" role="status" :aria-label="t('avatar.input.generating')">
        <span
          v-for="delay in [0, 200, 400]"
          :key="delay"
          aria-hidden="true"
          class="typing-dot size-2 rounded-full bg-primary"
          :style="{ animationDelay: `${delay}ms` }"
        />
      </div>
    </div>
  </aside>
</template>

<style scoped>
/* Indicador de "escribiendo": un pulso suave con salida exponencial (sin rebote) */
.typing-dot {
  animation: typing-dot 1.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}
@keyframes typing-dot {
  0%,
  100% {
    opacity: 0.3;
    transform: scale(0.8);
  }
  30% {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
