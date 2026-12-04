<script setup>
// Vista clásica de conversación (solo chat). La sección principal ahora es AvatarChatView.
import { watch, nextTick, useTemplateRef, onUnmounted } from 'vue'
import { MessageCircleHeart } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import { useCompanion } from '@/composables/useCompanion'
import ChatInterface from '@/components/ChatInterface.vue'
import LessonCarousel from '@/components/conversation/LessonCarousel.vue'
import { motion } from 'motion-v'
import { useConversation } from '@/composables/useConversation'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const { name: companionName } = useCompanion()
const chat = useTemplateRef('chat')

const {
  messages,
  input,
  lesson,
  lessonData,
  isLoading,
  conversationStarted,
  character,
  startConversation,
  sendMessage,
  stopAllAudio,
} = useConversation()

// Scroll al final cuando cambian los mensajes
watch(
  messages,
  async () => {
    await nextTick()
    chat.value?.scrollToBottom()
  },
  { deep: true },
)

// Detener el audio al salir
onUnmounted(() => {
  stopAllAudio()
})
</script>

<template>
  <div class="bg-sky-world flex h-dvh flex-col">
    <AppHeader back="/main" :title="t('avatar.view.talkingWith', { name: companionName })" />

    <div v-if="!conversationStarted" class="flex-1 flex items-center justify-center p-4">
      <motion.div
        :initial="{ opacity: 0, y: 20 }"
        :animate="{ opacity: 1, y: 0 }"
        class="panel w-full max-w-md space-y-3 p-4"
      >
        <div class="text-center">
          <h2 class="text-lg leading-tight font-extrabold">{{ t('conversation.chooseLesson') }}</h2>
          <i18n-t keypath="conversation.intro" tag="p" class="mt-0.5 text-sm text-muted-foreground">
            <template #name><span lang="ja">{{ companionName }}</span></template>
          </i18n-t>
        </div>
        <LessonCarousel v-model="lesson" />
        <p lang="ja" class="japanese-text text-center text-xs text-muted-foreground">{{ lessonData.goal }}</p>
        <button type="button" class="ribbon w-full" :disabled="!character" @click="startConversation">
          <MessageCircleHeart class="size-5 shrink-0" :stroke-width="2.5" />
          <i18n-t keypath="conversation.startWith" tag="span" class="truncate">
            <template #name><span lang="ja">{{ companionName }}</span></template>
          </i18n-t>
        </button>
      </motion.div>
    </div>
    <ChatInterface
      v-else
      ref="chat"
      v-model="input"
      :character="character"
      :messages="messages"
      :is-loading="isLoading"
      @send="sendMessage"
    />
  </div>
</template>
