<script setup>
// 通訳: intérprete en vivo para hablar con una persona real. Eliges en qué idioma se habla y a
// cuál se traduce; mientras hablan, el texto original y su traducción aparecen al momento
// (lo provisional, más tenue, se corrige hasta quedar fijo). "Turno" invierte la dirección
// para que conteste la otra persona.
//
// De momento está en pruebas: se muestra "Próximamente" salvo con ?preview=1.
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocalStorage } from '@vueuse/core'
import { useRoute } from 'vue-router'
import { ArrowLeftRight, Languages, Mic, Square, Loader2, Trash2 } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import ComingSoon from '@/components/shell/ComingSoon.vue'
import { useCompanion } from '@/composables/useCompanion'
import { useLiveInterpreter } from '@/composables/useLiveInterpreter'

const { t } = useI18n()
/** Aún sin afinar: solo se abre con ?preview=1 */
const preview = useRoute().query.preview === '1'
const companionName = useCompanion().name
const { sessions, status, error, start, stop, clear } = useLiveInterpreter()

/** Idiomas disponibles (nombre en su propio idioma: así se reconoce en cualquier interfaz) */
const LANGS = [
  { code: 'es', name: 'Español', short: 'ES' },
  { code: 'en', name: 'English', short: 'EN' },
  { code: 'ja', name: '日本語', short: 'JA' },
  { code: 'zh', name: '中文', short: 'ZH' },
]
const short = (code) => LANGS.find((l) => l.code === code)?.short ?? code.toUpperCase()

const langs = useLocalStorage('interpret-langs', { from: 'es', to: 'ja' }, { mergeDefaults: true })

// Mismo idioma en los dos lados: se intercambian
function setFrom(code) {
  if (code === langs.value.to) langs.value = { from: code, to: langs.value.from }
  else langs.value = { ...langs.value, from: code }
}
function setTo(code) {
  if (code === langs.value.from) langs.value = { from: langs.value.to, to: code }
  else langs.value = { ...langs.value, to: code }
}

const active = computed(() => status.value !== 'idle')

async function toggle() {
  if (active.value) await stop()
  else start({ ...langs.value })
}

/** Turno: invierte la dirección; si estaba escuchando, sigue escuchando en la nueva dirección */
async function swap() {
  const wasActive = status.value === 'listening' || status.value === 'connecting'
  langs.value = { from: langs.value.to, to: langs.value.from }
  if (wasActive) await start({ ...langs.value })
}

// Al cambiar de idioma con el micrófono abierto, se reinicia con el par nuevo
watch(
  () => [langs.value.from, langs.value.to],
  () => {
    if (status.value === 'listening') start({ ...langs.value })
  },
)

// La conversación baja sola mientras llega texto
const scroller = ref(null)
watch(
  sessions,
  async () => {
    await nextTick()
    const el = scroller.value
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  },
  { deep: true },
)

const hasContent = computed(() => sessions.value.some((s) => s.segments.length))

const chip =
  'min-h-11 rounded-xl border-2 px-2 text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring'
</script>

<template>
  <div class="bg-sky-world flex h-dvh flex-col">
    <AppHeader :title="t('talk.interpret.title')" back="/talk" />

    <!-- Próximamente (misma pantalla que 対戦) -->
    <ComingSoon
      v-if="!preview"
      :icon="Languages"
      ja="もうすぐ通訳[つうやく]できるよ！"
      :sub="t('talk.interpret.soon')"
      back="/talk"
      :back-label="t('talk.interpret.back')"
    />

    <main v-else class="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col gap-3 px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <!-- Par de idiomas: en qué se habla → a qué se traduce -->
      <section class="panel flex items-stretch gap-2 p-2.5" :aria-label="t('talk.interpret.langs')">
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <div role="group" :aria-label="t('talk.interpret.from')" class="grid grid-cols-4 gap-1.5">
            <span class="col-span-4 px-1 text-xs font-bold text-muted-foreground" aria-hidden="true">{{ t('talk.interpret.from') }}</span>
            <button
              v-for="l in LANGS"
              :key="l.code"
              type="button"
              :lang="l.code"
              :aria-pressed="langs.from === l.code"
              :title="l.name"
              :class="[chip, langs.from === l.code ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-accent']"
              @click="setFrom(l.code)"
            >
              {{ l.short }}
            </button>
          </div>
          <div role="group" :aria-label="t('talk.interpret.to')" class="grid grid-cols-4 gap-1.5">
            <span class="col-span-4 px-1 text-xs font-bold text-muted-foreground" aria-hidden="true">{{ t('talk.interpret.to') }}</span>
            <button
              v-for="l in LANGS"
              :key="l.code"
              type="button"
              :lang="l.code"
              :aria-pressed="langs.to === l.code"
              :title="l.name"
              :class="[chip, langs.to === l.code ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-accent']"
              @click="setTo(l.code)"
            >
              {{ l.short }}
            </button>
          </div>
        </div>
      </section>

      <!-- Conversación -->
      <div ref="scroller" class="-mt-1 min-h-0 flex-1 overflow-y-auto overscroll-contain pt-3" aria-live="polite">
        <CompanionBubble
          v-if="!hasContent && !error"
          ja="通訳[つうやく]するよ！"
          :sub="t('talk.interpret.empty')"
          :name="companionName"
          tail="none"
        />
        <ol v-else class="flex flex-col gap-2.5 pb-2">
          <template v-for="s in sessions" :key="s.id">
            <li v-for="(seg, i) in s.segments" :key="`${s.id}-${i}`" class="panel flex flex-col gap-1.5 px-4 py-3">
              <span class="text-[0.6875rem] font-extrabold text-primary">{{ short(s.from) }} → {{ short(s.to) }}</span>
              <p :lang="s.from" :class="['text-sm leading-snug text-muted-foreground', seg.partial && !seg.translation && 'opacity-70']">
                {{ seg.original }}
              </p>
              <p
                v-if="seg.translation || seg.partial"
                :lang="s.to"
                :class="['text-xl leading-snug font-extrabold text-pretty', seg.partial ? 'text-foreground/60' : 'text-foreground']"
              >
                {{ seg.translation || '…' }}
              </p>
            </li>
          </template>
        </ol>
      </div>

      <!-- Error -->
      <p v-if="error" role="alert" class="panel px-4 py-3 text-sm font-bold text-destructive">
        {{ t(`talk.interpret.errors.${error}`) }}
      </p>

      <!-- Controles al alcance del pulgar: turno · escuchar · borrar -->
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="panel flex size-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-full text-[0.6875rem] font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :aria-label="t('talk.interpret.swap')"
          :title="t('talk.interpret.swap')"
          @click="swap"
        >
          <ArrowLeftRight class="size-5 text-primary" :stroke-width="2.5" />
          {{ t('talk.interpret.swapShort') }}
        </button>

        <button type="button" class="ribbon min-w-0 flex-1" :disabled="status === 'connecting' || status === 'stopping'" @click="toggle">
          <Loader2 v-if="status === 'connecting' || status === 'stopping'" class="size-5 animate-spin" />
          <Square v-else-if="active" class="size-5" fill="currentColor" :stroke-width="0" />
          <Mic v-else class="size-5" :stroke-width="2.5" />
          <span class="flex min-w-0 flex-col items-start leading-tight">
            <span>{{ active ? t('talk.interpret.stop') : t('talk.interpret.start') }}</span>
            <span class="text-xs font-bold opacity-90">{{ short(langs.from) }} → {{ short(langs.to) }}</span>
          </span>
          <span v-if="status === 'listening'" class="relative ml-auto flex size-3" aria-hidden="true">
            <span class="absolute inline-flex size-full animate-ping rounded-full bg-white/70" />
            <span class="relative inline-flex size-3 rounded-full bg-white" />
          </span>
        </button>

        <button
          type="button"
          class="panel grid size-14 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
          :aria-label="t('talk.interpret.clear')"
          :title="t('talk.interpret.clear')"
          :disabled="!hasContent"
          @click="clear"
        >
          <Trash2 class="size-5 text-muted-foreground" :stroke-width="2.25" />
        </button>
      </div>
    </main>
  </div>
</template>
