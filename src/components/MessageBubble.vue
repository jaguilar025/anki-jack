<script setup>
import { computed, inject, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Volume2 } from '@lucide/vue'
import { useAudio } from '@/composables/useAudio'
import { useI18n } from 'vue-i18n'

/**
 * Burbuja de chat.
 * Props:
 *  - message: { role: 'user' | 'assistant', content: String, translation?: String,
 *               japanese: String, style?: String }
 *  - character: { value: String, ... } (se usa character.value como estilo por defecto de voz)
 * Sin emits. Usa useAudio() directamente para reproducir la frase japonesa,
 * salvo que un ancestro provea 'avatarSpeak' (vista del avatar): entonces la frase
 * pasa por el avatar para que mueva la boca y ponga la emoción.
 */
const props = defineProps({
  message: { type: Object, required: true },
  character: { type: Object, required: true },
})

const { t } = useI18n()
// Sin caché: son frases de conversación, casi nunca se repiten
const { playAudio, isSpeaking } = useAudio({ cache: false })
/** @type {((text: string, speaker: string, emotion?: string) => Promise<void>) | null} */
const avatarSpeak = inject('avatarSpeak', null)
const showTranslation = ref(true)

const isAssistant = computed(() => props.message.role === 'assistant')

async function handleSpeak() {
  const speaker = props.message.style || props.character.value
  if (avatarSpeak) await avatarSpeak(props.message.japanese, speaker, props.message.emotion)
  else await playAudio(props.message.japanese, speaker)
}
</script>

<template>
  <div :class="['flex', isAssistant ? 'justify-start' : 'justify-end']">
    <div
      :class="[
        'rounded-lg p-3 max-w-[80%]',
        isAssistant
          ? 'bg-secondary text-secondary-foreground'
          : 'bg-primary text-primary-foreground',
      ]"
    >
      <div class="flex flex-col gap-2">
        <div class="flex items-start gap-2">
          <p lang="ja" class="japanese-text text-sm md:text-base">
            {{ message.japanese }}
          </p>

          <Button
            v-if="isAssistant"
            type="button"
            variant="ghost"
            size="icon"
            class="-my-2.5 -mr-2.5 size-11 shrink-0 rounded-full"
            :aria-label="t('study.chat.speak')"
            @click="handleSpeak"
          >
            <Volume2 :class="['size-4', isSpeaking ? 'text-primary animate-pulse' : '']" />
          </Button>
        </div>

        <p
          v-if="isAssistant && message.translation && showTranslation"
          class="text-xs text-muted-foreground mt-1 italic"
        >
          {{ message.translation }}
        </p>

        <Button
          v-if="isAssistant && message.translation"
          type="button"
          variant="ghost"
          size="sm"
          class="-mb-2 -ml-2 min-h-11 self-start px-2 text-xs"
          @click="showTranslation = !showTranslation"
        >
          {{ showTranslation ? t('study.chat.hideTranslation') : t('study.chat.showTranslation') }}
        </Button>
      </div>
    </div>
  </div>
</template>
