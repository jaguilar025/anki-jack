<script setup>
// Barra de entrada flotante tipo "cápsula": texto + micrófono + enviar (+ detener, oculto).
//  - v-model: texto del mensaje
//  - props: loading (esperando respuesta), speaking (el avatar está hablando), showStop (botón ■)
//  - emits: send, stop (corta el audio y el micrófono)
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import { Loader2, Mic, Send, Square } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { useI18n } from 'vue-i18n'
import { useDictation } from '@/composables/useDictation'

const props = defineProps({
  loading: { type: Boolean, default: false },
  speaking: { type: Boolean, default: false },
  /** Botón ■ (corta la voz y el micrófono). Oculto: estorbaba junto a enviar. */
  showStop: { type: Boolean, default: false },
})
const text = defineModel({ type: String, default: '' })
const emit = defineEmits(['send', 'stop'])

const { t } = useI18n()
const textarea = useTemplateRef('textarea')

// Dictado en japonés (Soniox; si no está disponible, el del navegador). Al pulsar stop se envía
// todo lo dicho como un solo mensaje: las pausas al hablar no lo cortan.
const mic = useDictation({
  onInterim: (t) => (text.value = t),
  onFinal: (t) => {
    text.value = t
    emit('send')
  },
})

// Mensaje según el código de error del dictado (el código va al final para diagnosticar)
const MIC_ERRORS = {
  'not-allowed': 'micDenied',
  'start-timeout': 'micTimeout',
  'start-failed': 'micTimeout',
  'audio-capture': 'micBusy',
  'service-not-allowed': 'micService',
  network: 'micNetwork',
  'language-not-supported': 'micLanguage',
  'ended-early': 'micEndedEarly',
}
watch(mic.error, (e) => {
  if (!e) return
  const key = MIC_ERRORS[e]
  toast.error(key ? t(`avatar.input.${key}`) : t('avatar.input.micError', { error: e }), {
    // Código y secuencia de eventos del navegador, para diagnosticar en el dispositivo
    description: [`(${e})`, mic.trace.value].filter(Boolean).join(' '),
    duration: 8000,
  })
})

const canSend = computed(() => !props.loading && text.value.trim().length > 0)

const placeholder = computed(() => {
  if (props.loading) return t('avatar.input.generating')
  if (mic.status.value === 'starting') return t('avatar.input.micStarting')
  if (mic.isListening.value) return t('avatar.input.listening')
  return t('avatar.input.placeholder')
})

// Crece con el texto hasta ~5 líneas
function autoResize() {
  const el = textarea.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 132)}px`
}
watch(text, () => nextTick(autoResize))

function send() {
  if (canSend.value) emit('send')
}

function onKeydown(event) {
  // isComposing: Enter que confirma la conversión del IME japonés no debe enviar
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    send()
  }
}

function toggleMic() {
  if (mic.isListening.value) mic.stop()
  else mic.start()
}

function stop() {
  mic.abort()
  emit('stop')
}
</script>

<template>
  <div class="glass flex items-end gap-1.5 rounded-[28px] p-2 pl-4 sm:gap-2">
    <textarea
      ref="textarea"
      v-model="text"
      rows="1"
      :placeholder="placeholder"
      :disabled="loading"
      class="min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[15px] leading-6 outline-none placeholder:text-muted-foreground disabled:opacity-60"
      @keydown="onKeydown"
    />

    <button
      v-if="mic.isSupported"
      type="button"
      :title="mic.isListening.value ? t('avatar.input.micStop') : t('avatar.input.micStart')"
      :aria-label="mic.isListening.value ? t('avatar.input.micStop') : t('avatar.input.micStart')"
      :disabled="loading || speaking"
      :class="[
        'flex size-11 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-40',
        mic.isListening.value
          ? 'bg-rose-500 text-white animate-[mic-pulse_1.5s_ease-out_infinite]'
          : 'bg-foreground/10 hover:bg-foreground/20',
      ]"
      @click="toggleMic"
    >
      <Mic class="size-5" />
    </button>

    <button
      type="button"
      :title="t('avatar.input.send')"
      :aria-label="t('avatar.input.send')"
      :disabled="!canSend"
      class="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition hover:brightness-110 disabled:opacity-40 disabled:shadow-none"
      @click="send"
    >
      <Loader2 v-if="loading" class="size-5 animate-spin" />
      <Send v-else class="size-5" />
    </button>

    <button
      v-if="showStop"
      type="button"
      :title="t('avatar.input.stop')"
      :aria-label="t('avatar.input.stop')"
      class="flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground/10 transition-colors hover:bg-foreground/20"
      @click="stop"
    >
      <Square class="size-4 fill-current" />
    </button>
  </div>
</template>
