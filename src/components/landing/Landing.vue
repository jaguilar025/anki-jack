<script setup>
// Portada: elegir la voz (CV) de la compañera. Cada retrato es un personaje de VOICEVOX con su
// voz y personalidad; el cuerpo (modelo 3D) se elige aparte, en su ficha. La esfera ocupa la
// pantalla; arriba, una pista de uso; abajo, el CV de delante y la cinta "この声にする".
// La voz suena solo tras un gesto del usuario (tocar, deslizar o las flechas): nunca sola.
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ChevronLeft, ChevronRight, Hand, Play, Volume2 } from '@lucide/vue'
import InfiniteMenu from './InfiniteMenu.vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import { useAudio } from '@/composables/useAudio'
import { useVoiceStore } from '@/stores/voice'
import { CHANGE_COMPANION_QUERY, useOnboarding } from '@/composables/useOnboarding'
import voices from '@/data/voices.json'

const items = voices

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const voice = useVoiceStore()
const { markCompanionChosen } = useOnboarding()
const { playAudio, stopAllAudio } = useAudio()

const menu = useTemplateRef('menu')
const active = ref(null)
const moving = ref(false)

/** Vino desde "Cambiar compañera" (ya tiene una): se puede volver sin elegir */
const changing = computed(() => CHANGE_COMPANION_QUERY in route.query)
// Por id: `active` es un ref (proxy reactivo), así que indexOf nunca encontraría el objeto
const activeIndex = computed(() => items.findIndex((v) => v.id === active.value?.id))

/** Saluda con la voz del personaje (si el navegador bloquea el audio, no pasa nada) */
async function listen(item = active.value) {
  if (!item) return
  stopAllAudio()
  try {
    await playAudio(item.word, String(item.id_style_default))
  } catch (error) {
    console.warn('[Landing] No se pudo reproducir la voz:', error)
  }
}

/** Flechas (teclado y lectores de pantalla): gira la esfera y saluda */
function step(delta) {
  const n = items.length
  const next = items[(Math.max(0, activeIndex.value) + delta + n) % n]
  menu.value?.focusItem(items.indexOf(next))
  active.value = next
  listen(next)
}

function onKeydown(event) {
  if (event.key === 'ArrowRight') step(1)
  else if (event.key === 'ArrowLeft') step(-1)
}

function start() {
  if (!active.value) return
  stopAllAudio()
  voice.setVoice(active.value.id_style_default)
  markCompanionChosen()
  router.push('/main')
}

// Al cambiar de compañera, la actual aparece delante
onMounted(() => {
  const current = items.findIndex((v) => v.id_style_default === voice.voiceID)
  if (changing.value && current >= 0) menu.value?.focusItem(current)
})
</script>

<template>
  <!-- Fondo negro: los retratos son línea blanca sobre negro (provisional, hasta tener retratos
       pensados para el cielo de la app) -->
  <div class="relative isolate h-dvh overflow-hidden bg-black [--panel:var(--card)]" @keydown="onKeydown">
    <!-- Paneles opacos: la esfera gira detrás y no debe transparentarse bajo los textos -->
    <InfiniteMenu
      ref="menu"
      class="absolute inset-0 -z-10"
      :items="items"
      @active="active = $event"
      @moving="moving = $event"
      @settle="listen"
    />

    <!-- Arriba: volver (solo al cambiar de compañera) y la pista de uso -->
    <AppHeader v-if="changing" back="/main" :title="t('menu.profile.changeVoice')" />
    <div :class="['pointer-events-none px-4', changing ? '' : 'pt-safe']">
      <h1 class="sr-only">{{ t('menu.companion.pickTitle') }}</h1>
      <p
        class="panel mx-auto mt-2 flex w-fit max-w-full items-center gap-2 px-4 py-2.5 text-[0.8125rem] leading-snug font-bold text-pretty"
      >
        <Hand class="size-4 shrink-0 text-primary" :stroke-width="2.5" aria-hidden="true" />
        {{ t('menu.companion.hint') }}
      </p>
    </div>

    <!-- Abajo: la compañera de delante + entrar -->
    <section
      class="absolute inset-x-0 bottom-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      :aria-label="t('menu.companion.pickTitle')"
    >
      <div class="mx-auto flex max-w-md flex-col gap-3">
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="panel grid size-12 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="t('menu.companion.prev')"
            @click="step(-1)"
          >
            <ChevronLeft class="size-6" :stroke-width="2.5" />
          </button>

          <div
            :class="[
              'panel flex min-w-0 flex-1 items-center gap-2 py-2 pr-2 pl-4 transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
              moving ? 'opacity-40' : 'opacity-100',
            ]"
            aria-live="polite"
          >
            <div class="min-w-0 flex-1">
              <p class="flex items-baseline gap-1.5 truncate text-xl leading-tight font-extrabold">
                <span class="text-xs font-extrabold text-primary">CV</span>
                <span lang="ja" class="truncate">{{ active?.title ?? '…' }}</span>
              </p>
              <p class="truncate text-xs font-bold text-muted-foreground">{{ active?.description }}</p>
            </div>
            <button
              type="button"
              class="grid size-11 shrink-0 place-items-center rounded-full bg-primary/12 text-primary outline-none transition-colors hover:bg-primary/20 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
              :aria-label="t('menu.companion.listen', { name: active?.title ?? '' })"
              :disabled="!active"
              @click="listen()"
            >
              <Volume2 class="size-5" :stroke-width="2.5" />
            </button>
          </div>

          <button
            type="button"
            class="panel grid size-12 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="t('menu.companion.next')"
            @click="step(1)"
          >
            <ChevronRight class="size-6" :stroke-width="2.5" />
          </button>
        </div>

        <button type="button" class="ribbon w-full" :disabled="!active" @click="start">
          <Play class="size-5 shrink-0" fill="currentColor" :stroke-width="0" />
          <span class="flex min-w-0 flex-col items-start leading-tight">
            <span lang="ja" class="text-base">{{ changing ? 'この声にする' : 'この声で始める' }}</span>
            <i18n-t keypath="menu.companion.startWith" tag="span" class="truncate text-xs font-bold opacity-80">
              <template #name><span lang="ja">{{ active?.title }}</span></template>
            </i18n-t>
          </span>
        </button>
      </div>
    </section>
  </div>
</template>
