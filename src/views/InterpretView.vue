<script setup>
// 通訳: intérprete en vivo para hablar con una persona real. Eliges en qué idioma se habla y a
// cuál se traduce; mientras hablan, el texto original y su traducción aparecen al momento
// (lo provisional, más tenue, se corrige hasta quedar fijo). "Turno" invierte la dirección
// para que conteste la otra persona.
//
// Los idiomas y la vista horizontal están en Ajustes (engrane), para que la conversación ocupe
// la pantalla. En horizontal desaparece la cabecera y los controles quedan en una columna de
// iconos a la derecha: ajustes arriba, escuchar en medio, par activo y turno abajo (borrar
// queda en Ajustes).
//
// Dual (frente a frente, en vertical u horizontal): la pantalla se parte en dos, una por persona.
// La de arriba va girada 180° para quien está enfrente. Cada mitad tiene su botón para hablar; ahí
// cada quien ve su propia transcripción (tarjeta con contorno, para comprobar que se entendió bien)
// y la traducción de lo que dice la otra persona. Sin cabecera ni columna lateral: solo queda un
// engrane pequeño de Ajustes junto al botón de la mitad de abajo (la del dueño del teléfono).
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useEventListener, useLocalStorage } from '@vueuse/core'
import { ArrowLeftRight, House, Mic, Square, Loader2, Settings2, Trash2, X } from '@lucide/vue'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import AppHeader from '@/components/shell/AppHeader.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import PinnedFeed from '@/components/talk/PinnedFeed.vue'
import { useCompanion } from '@/composables/useCompanion'
import { useLiveInterpreter } from '@/composables/useLiveInterpreter'

const { t } = useI18n()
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

// Dual: una mitad por persona. "Hablo" (de Ajustes) siempre abajo y "Traducir a" arriba; cambiar de
// turno no las mueve (solo cambia quién habla)
// Se entra siempre en Dual (se puede apagar en Ajustes durante la visita)
const dual = ref(true)
const halves = useLocalStorage('interpret-halves', { bottom: langs.value.from, top: langs.value.to }, { mergeDefaults: true })

/** Pausa (ms) tras la que Soniox da por terminada una frase: más larga, frases más completas */
const PAUSES = [1000, 2000, 3000]
const pauseMs = useLocalStorage('interpret-pause', 1000)
const listen = () => start({ ...langs.value, pauseMs: pauseMs.value })
// Si se cambia mientras escucha, se reinicia con la pausa nueva
watch(pauseMs, () => {
  if (status.value === 'listening') listen()
})

// Mismo idioma en los dos lados: se intercambian
/**
 * Par elegido en Ajustes. En Dual es fijo aunque se cambie de turno: "Hablo" es la mitad de abajo
 * y "Traducir a" la de arriba; fuera de Dual es la dirección actual.
 */
const chosen = computed(() => (dual.value ? { from: halves.value.bottom, to: halves.value.top } : langs.value))

/** Aplica un par elegido en Ajustes: quien habla es "Hablo" (en Dual, la mitad de abajo) */
function choose(pair) {
  halves.value = { bottom: pair.from, top: pair.to }
  langs.value = pair
}
// Mismo idioma en los dos lados: se intercambian
function setFrom(code) {
  const { from, to } = chosen.value
  choose(code === to ? { from: code, to: from } : { from: code, to })
}
function setTo(code) {
  const { from, to } = chosen.value
  choose(code === from ? { from: to, to: code } : { from, to: code })
}

const active = computed(() => status.value !== 'idle')

async function toggle() {
  if (active.value) await stop()
  else listen()
}

/** Turno: invierte la dirección; si estaba escuchando, sigue escuchando en la nueva dirección */
async function swap() {
  const wasActive = status.value === 'listening' || status.value === 'connecting'
  langs.value = { from: langs.value.to, to: langs.value.from }
  if (wasActive) await listen()
}

// Cambio de idiomas:
//  - otro par (en Ajustes): es otra conversación → se limpia (y sigue escuchando si lo hacía)
//  - el mismo par invertido (Turno): misma conversación → solo se reinicia con la nueva dirección
watch(
  () => [langs.value.from, langs.value.to],
  async ([from, to], [oldFrom, oldTo]) => {
    // Se volvió a guardar el mismo par (p. ej. al pulsar la mitad que ya tenía el turno): nada cambió.
    // Sin esto se tomaba como par nuevo y cortaba la conexión que se estaba abriendo.
    if (from === oldFrom && to === oldTo) return
    const swapped = from === oldTo && to === oldFrom
    if (!swapped) {
      const wasListening = status.value === 'listening'
      if (active.value) await stop()
      clear()
      if (wasListening) listen()
      return
    }
    if (status.value === 'listening') listen()
  },
)

// Conversación como lista plana de frases (el desplazamiento lo maneja PinnedFeed: el último
// mensaje flota abajo y el historial se puede releer sin que salte al llegar texto)
const messages = computed(() =>
  sessions.value.flatMap((s) => s.segments.map((seg, i) => ({ key: `${s.id}-${i}`, from: s.from, to: s.to, ...seg }))),
)

const hasContent = computed(() => sessions.value.some((s) => s.segments.length))

// Ajustes y aviso inicial
const showSettings = ref(false)
const hintDismissed = useLocalStorage('interpret-hint-dismissed', false)

// Vista horizontal: pantalla completa y giro a horizontal si el dispositivo lo permite
// (en navegadores que no lo permiten, solo cambia la distribución)
// No se recuerda entre visitas: la pantalla completa y el giro no se pueden recuperar solos al
// volver (el navegador exige un toque), y el interruptor quedaba encendido sin estar en horizontal
const horizontal = ref(false)
let fullscreenByUs = false // la pantalla completa la pidió la vista horizontal

async function enterLandscape() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen()
      fullscreenByUs = true
    }
    await screen.orientation?.lock?.('landscape')
  } catch {
    /* sin permiso o no disponible: se queda la distribución horizontal */
  }
}
function leaveLandscape() {
  try {
    screen.orientation?.unlock?.()
  } catch {
    /* no disponible */
  }
  fullscreenByUs = false
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
}
// Si el sistema saca de la pantalla completa (salir de la app, gesto de volver…), se deja de
// estar en horizontal: así el interruptor nunca queda encendido sin estarlo de verdad. (En
// iPhone no hay pantalla completa: ahí la vista horizontal es solo la distribución y se mantiene.)
useEventListener(document, 'fullscreenchange', () => {
  if (!document.fullscreenElement && fullscreenByUs) {
    fullscreenByUs = false
    horizontal.value = false
    try {
      screen.orientation?.unlock?.()
    } catch {
      /* no disponible */
    }
  }
})
function setHorizontal(on) {
  horizontal.value = on
  if (on) enterLandscape()
  else leaveLandscape()
}

const isDual = computed(() => dual.value)
function setDual(on) {
  dual.value = on
}

/** Mitad a la que le toca hablar: la del idioma de entrada actual */
const speakingSide = computed(() => (halves.value.top === langs.value.from ? 'top' : 'bottom'))

/** Textos de cada mitad en el idioma de esa persona (quien está enfrente puede no leer la interfaz) */
const DUAL_TEXT = {
  es: { speak: 'Hablar', connecting: 'Conectando', listening: 'Te escucho', hint: 'Pulsa Hablar y di algo' },
  en: { speak: 'Speak', connecting: 'Connecting', listening: 'Listening', hint: 'Tap Speak and say something' },
  ja: { speak: '話す', connecting: '接続中', listening: '聞き取り中', hint: '「話す」を押して話してください' },
  zh: { speak: '说话', connecting: '连接中', listening: '正在听', hint: '点击「说话」开始说话' },
}

/** Lo que ve cada mitad: su propia transcripción y la traducción de lo que dice la otra persona */
const feeds = computed(() => {
  const out = { top: [], bottom: [] }
  for (const s of sessions.value) {
    s.segments.forEach((seg, i) => {
      for (const side of ['top', 'bottom']) {
        const lang = halves.value[side]
        if (s.from === lang) {
          out[side].push({ key: `${s.id}-${i}-o`, own: true, text: seg.original, partial: seg.partial && !seg.translation })
        } else if (s.to === lang && (seg.translation || seg.partial)) {
          out[side].push({ key: `${s.id}-${i}-t`, own: false, text: seg.translation, partial: seg.partial })
        }
      }
    })
  }
  return out
})

/** Botón de una mitad: le da el turno a esa persona y escucha; si ya la escuchaba, se detiene */
async function speakFrom(side) {
  const from = halves.value[side]
  const to = halves.value[side === 'top' ? 'bottom' : 'top']
  if (langs.value.from === from && active.value) return stop()
  const wasListening = status.value === 'listening'
  if (langs.value.from !== from || langs.value.to !== to) langs.value = { from, to }
  if (!wasListening) listen() // si ya escuchaba, el cambio de idioma lo reinicia
}

onUnmounted(leaveLandscape)

const iconBtn =
  'panel grid size-12 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40'
const chip =
  'min-h-11 rounded-xl border-2 px-2 text-sm font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring'
</script>

<template>
  <div :class="['bg-sky-world flex h-dvh', horizontal ? 'flex-row' : 'flex-col']">
    <AppHeader v-if="!horizontal && !isDual" :title="t('talk.interpret.title')" back="/talk">
      <template #actions>
        <button
          type="button"
          class="grid size-11 place-items-center rounded-full outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          :aria-label="t('talk.interpret.settings')"
          :title="t('talk.interpret.settings')"
          @click="showSettings = true"
        >
          <Settings2 class="size-5" :stroke-width="2.25" />
        </button>
      </template>
    </AppHeader>

    <!-- Dual: una mitad por persona (la de arriba girada para quien está enfrente) -->
    <main
      v-if="isDual"
      class="flex min-h-0 min-w-0 flex-1 flex-col gap-2 pt-[max(0.5rem,env(safe-area-inset-top))] pr-[max(0.5rem,env(safe-area-inset-right))] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))]"
    >
      <section
        v-for="side in ['top', 'bottom']"
        :key="side"
        :lang="halves[side]"
        :aria-label="LANGS.find((l) => l.code === halves[side])?.name"
        :class="[
          'flex min-h-0 flex-1 gap-2 rounded-2xl p-1.5 transition-colors',
          side === 'top' && 'rotate-180',
          // Conectando: aún no escucha → apagada (mismo gris que la cinta desactivada) para que no se hable antes
          speakingSide === side && status === 'connecting'
            ? 'opacity-60 ring-1 ring-border/60 grayscale-[0.85]'
            : speakingSide === side
              ? 'bg-primary/10 ring-2 ring-primary'
              : 'ring-1 ring-border/60',
        ]"
      >
        <div class="flex min-h-0 flex-1 flex-col px-1">
          <div v-if="!feeds[side].length" class="flex h-full flex-col items-center justify-center gap-1 px-2 text-center">
            <span class="text-xs font-extrabold text-primary">{{ short(halves[side]) }} → {{ short(halves[side === 'top' ? 'bottom' : 'top']) }}</span>
            <p class="text-sm font-bold text-muted-foreground">{{ DUAL_TEXT[halves[side]].hint }}</p>
          </div>
          <PinnedFeed v-else v-slot="{ item, floating }" :items="feeds[side]" :gap="8" class="my-1">
            <div
              :class="
                item.own
                  ? ['rounded-2xl border-2 border-primary/70 px-3 py-1.5', floating && 'bg-[var(--panel)] backdrop-blur-md']
                  : 'panel px-3 py-1.5'
              "
            >
              <!-- Propia: lo que dijo esta persona, para comprobar que se entendió bien -->
              <p v-if="item.own" :class="['text-base leading-snug text-muted-foreground', item.partial && 'opacity-60']">{{ item.text }}</p>
              <!-- De la otra persona: ya traducido -->
              <p v-else :class="['text-xl leading-snug font-extrabold text-pretty', item.partial && 'text-foreground/60']">
                {{ item.text || '…' }}
              </p>
            </div>
          </PinnedFeed>
        </div>

        <div class="flex w-16 shrink-0 flex-col gap-1.5">
          <button
            v-if="side === 'bottom'"
            type="button"
            class="panel grid h-9 shrink-0 place-items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="t('talk.interpret.settings')"
            :title="t('talk.interpret.settings')"
            @click="showSettings = true"
          >
            <Settings2 class="size-4" :stroke-width="2.25" />
          </button>
        <button
          type="button"
          :class="[
            'flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-center text-[0.6875rem] leading-tight font-extrabold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
            speakingSide === side && active ? 'bg-primary text-primary-foreground' : 'panel text-primary',
          ]"
          :disabled="speakingSide === side && (status === 'connecting' || status === 'stopping')"
          @click="speakFrom(side)"
        >
          <Loader2 v-if="speakingSide === side && (status === 'connecting' || status === 'stopping')" class="size-6 animate-spin" />
          <Square v-else-if="speakingSide === side && active" class="size-5" fill="currentColor" :stroke-width="0" />
          <Mic v-else class="size-6" :stroke-width="2.5" />
          {{
              speakingSide !== side || !active
                ? DUAL_TEXT[halves[side]].speak
                : status === 'connecting'
                  ? DUAL_TEXT[halves[side]].connecting
                  : DUAL_TEXT[halves[side]].listening
            }}
        </button>
        </div>
      </section>

      <p v-if="error" role="alert" class="panel px-4 py-2 text-sm font-bold text-destructive">
        {{ t(`talk.interpret.errors.${error}`) }}
      </p>
    </main>

    <main
      v-else
      :class="[
        'flex min-h-0 min-w-0 flex-1 flex-col gap-3',
        horizontal
          ? 'py-[max(0.75rem,env(safe-area-inset-top))] pl-[max(0.75rem,env(safe-area-inset-left))]'
          : 'mx-auto w-full max-w-xl px-3 pb-[max(1rem,env(safe-area-inset-bottom))]',
      ]"
    >
      <!-- Conversación -->
      <div :class="['flex min-h-0 flex-1 flex-col', !horizontal && '-mt-1 pt-3']">
        <!-- Aviso inicial (se puede cerrar; en horizontal no aparece) -->
        <div v-if="!hasContent && !error && !hintDismissed && !horizontal" class="relative">
          <CompanionBubble ja="通訳[つうやく]するよ！" :sub="t('talk.interpret.empty')" :name="companionName" tail="none" class="pr-12" />
          <button
            type="button"
            class="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="t('talk.interpret.dismissHint')"
            @click="hintDismissed = true"
          >
            <X class="size-5" :stroke-width="2.5" />
          </button>
        </div>
        <p
          v-else-if="!hasContent && !error && horizontal"
          class="grid h-full place-items-center text-3xl font-extrabold text-muted-foreground/50"
          aria-hidden="true"
        >
          {{ short(langs.from) }} → {{ short(langs.to) }}
        </p>

        <PinnedFeed v-if="hasContent" v-slot="{ item: m }" :items="messages" class="mb-2">
          <div class="panel flex flex-col gap-1.5 px-4 py-3">
            <span class="text-[0.6875rem] font-extrabold text-primary">{{ short(m.from) }} → {{ short(m.to) }}</span>
            <p :lang="m.from" :class="['text-sm leading-snug text-muted-foreground', m.partial && !m.translation && 'opacity-70']">
              {{ m.original }}
            </p>
            <p
              v-if="m.translation || m.partial"
              :lang="m.to"
              :class="[
                'leading-snug font-extrabold text-pretty',
                horizontal ? 'text-2xl' : 'text-xl',
                m.partial ? 'text-foreground/60' : 'text-foreground',
              ]"
            >
              {{ m.translation || '…' }}
            </p>
          </div>
        </PinnedFeed>
      </div>

      <!-- Error -->
      <p v-if="error" role="alert" class="panel px-4 py-3 text-sm font-bold text-destructive">
        {{ t(`talk.interpret.errors.${error}`) }}
      </p>

      <!-- Vertical: controles al alcance del pulgar (turno · escuchar · borrar) -->
      <div v-if="!horizontal" class="flex items-center gap-3">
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
        </button>

        <button :class="[iconBtn, 'size-14']" :aria-label="t('talk.interpret.clear')" :title="t('talk.interpret.clear')" :disabled="!hasContent" @click="clear">
          <Trash2 class="size-5 text-muted-foreground" :stroke-width="2.25" />
        </button>
      </div>
    </main>

    <!-- Horizontal: columna de iconos a la derecha (ajustes · escuchar · par activo y turno) -->
    <nav
      v-if="horizontal && !isDual"
      class="flex w-[4.5rem] shrink-0 flex-col items-center justify-between py-[max(0.75rem,env(safe-area-inset-top))] pr-[env(safe-area-inset-right)]"
      :aria-label="t('talk.interpret.controls')"
    >
      <button type="button" :class="iconBtn" :aria-label="t('talk.interpret.settings')" :title="t('talk.interpret.settings')" @click="showSettings = true">
        <Settings2 class="size-5" :stroke-width="2.25" />
      </button>

      <button
        type="button"
        class="relative grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg outline-none transition-transform active:scale-95 focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-60 disabled:grayscale-[0.85]"
        :aria-label="`${active ? t('talk.interpret.stop') : t('talk.interpret.start')} · ${short(langs.from)} → ${short(langs.to)}`"
        :disabled="status === 'connecting' || status === 'stopping'"
        @click="toggle"
      >
        <Loader2 v-if="status === 'connecting' || status === 'stopping'" class="size-6 animate-spin" />
        <Square v-else-if="active" class="size-6" fill="currentColor" :stroke-width="0" />
        <Mic v-else class="size-7" :stroke-width="2.5" />
      </button>

      <div class="flex flex-col items-center gap-1.5">
        <span class="text-[0.6875rem] font-extrabold whitespace-nowrap text-primary" aria-hidden="true">
          {{ short(langs.from) }} → {{ short(langs.to) }}
        </span>
        <button
          type="button"
          :class="iconBtn"
          :aria-label="`${t('talk.interpret.swap')} · ${short(langs.from)} → ${short(langs.to)}`"
          :title="t('talk.interpret.swap')"
          @click="swap"
        >
          <ArrowLeftRight class="size-5 text-primary" :stroke-width="2.5" />
        </button>
      </div>
    </nav>

    <!-- Ajustes: idiomas y vista -->
    <Sheet v-model:open="showSettings">
      <SheetContent
        :side="horizontal ? 'right' : 'bottom'"
        :class="[
          'gap-0 overflow-y-auto border-0 bg-background p-0 [&>button.absolute]:hidden',
          horizontal ? 'w-80 max-w-[85vw]' : 'mx-auto max-h-[90dvh] max-w-md rounded-t-[1.75rem]',
        ]"
      >
        <div class="flex items-center gap-2 px-4 pt-4 pb-2">
          <SheetTitle class="flex-1 text-lg font-extrabold">{{ t('talk.interpret.settings') }}</SheetTitle>
          <SheetDescription class="sr-only">{{ t('talk.interpret.langs') }}</SheetDescription>
          <button
            type="button"
            class="grid size-11 place-items-center rounded-full outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="t('common.close')"
            @click="showSettings = false"
          >
            <X class="size-5" :stroke-width="2.5" />
          </button>
        </div>

        <div class="flex flex-col gap-4 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div v-for="side in ['from', 'to']" :key="side" role="group" :aria-label="t(`talk.interpret.${side}`)" class="grid grid-cols-4 gap-1.5">
            <span class="col-span-4 px-1 text-xs font-bold text-muted-foreground" aria-hidden="true">{{ t(`talk.interpret.${side}`) }}</span>
            <button
              v-for="l in LANGS"
              :key="l.code"
              type="button"
              :lang="l.code"
              :aria-pressed="chosen[side] === l.code"
              :title="l.name"
              :class="[chip, chosen[side] === l.code ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-accent']"
              @click="side === 'from' ? setFrom(l.code) : setTo(l.code)"
            >
              {{ l.short }}
            </button>
          </div>

          <div role="group" :aria-label="t('talk.interpret.pause')" class="grid grid-cols-3 gap-1.5">
            <span class="col-span-3 flex flex-col px-1" aria-hidden="true">
              <span class="text-xs font-bold text-muted-foreground">{{ t('talk.interpret.pause') }}</span>
              <span class="text-[0.6875rem] text-muted-foreground/80">{{ t('talk.interpret.pauseHint') }}</span>
            </span>
            <button
              v-for="ms in PAUSES"
              :key="ms"
              type="button"
              :aria-pressed="pauseMs === ms"
              :class="[chip, pauseMs === ms ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-accent']"
              @click="pauseMs = ms"
            >
              {{ ms / 1000 }} s
            </button>
          </div>

          <label class="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 border-border px-3 py-2">
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="text-sm font-extrabold">{{ t('talk.interpret.horizontal') }}</span>
              <span class="text-xs text-muted-foreground">{{ t('talk.interpret.horizontalHint') }}</span>
            </span>
            <Switch :model-value="horizontal" @update:model-value="setHorizontal" />
          </label>

          <label class="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 border-border px-3 py-2">
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="text-sm font-extrabold">{{ t('talk.interpret.dual') }}</span>
              <span class="text-xs text-muted-foreground">{{ t('talk.interpret.dualHint') }}</span>
            </span>
            <Switch :model-value="dual" @update:model-value="setDual" />
          </label>

          <!-- En horizontal y en Dual, borrar vive aquí (no hay botón en pantalla) -->
          <button
            v-if="horizontal || isDual"
            type="button"
            class="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-border px-3 text-sm font-bold text-destructive outline-none transition-colors hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            :disabled="!hasContent"
            @click="clear(); showSettings = false"
          >
            <Trash2 class="size-4" :stroke-width="2.5" /> {{ t('talk.interpret.clear') }}
          </button>

          <!-- Salida a ホーム (en horizontal y en Dual no hay cabecera con "volver") -->
          <RouterLink
            to="/main"
            class="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-border px-3 text-sm font-bold outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <House class="size-4" :stroke-width="2.5" /> {{ t('shell.tabs.home') }}
          </RouterLink>
        </div>
      </SheetContent>
    </Sheet>
  </div>
</template>
