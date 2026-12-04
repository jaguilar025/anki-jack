<script setup>
// Tour de bienvenida de ホーム, guiado por la compañera. Solo la primera visita a /main
// (se guarda en localStorage, ver useOnboarding). Oscurece la pantalla, deja ver el elemento
// del paso actual y pone el globo de la compañera al lado.
//  - Siguiente / Saltar; Esc salta, → avanza, ← retrocede. El foco queda dentro del tour.
//  - Tocar fuera avanza: nunca bloquea la pantalla para siempre.
// Los elementos se buscan por su etiqueta accesible (no hace falta marcar MainView ni BottomNav).
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import { useOnboarding } from '@/composables/useOnboarding'
import { useCompanion } from '@/composables/useCompanion'

const { t } = useI18n()
const { name: companionName } = useCompanion()
const { tourDone, markTourDone } = useOnboarding()


// Cada paso: qué resaltar (selectores CSS, se usa el primero que exista de cada uno) y qué dice
const steps = computed(() => [
  {
    id: 'profile',
    targets: ['[data-profile-chip]'],
    ja: 'わたしのプロフィールだよ',
    sub: t('onboarding.steps.profile'),
  },
  {
    id: 'resume',
    targets: ['main button.ribbon'],
    ja: '「続[つづ]きから」ですぐ再開[さいかい]！',
    sub: t('onboarding.steps.resume'),
  },
  {
    id: 'areas',
    targets: [`nav[aria-label="${t('shell.navLabel')}"] ul`],
    ja: 'エリアはここから！',
    sub: t('onboarding.steps.areas'),
  },
  {
    id: 'companion',
    targets: ['[data-companion-stage]'],
    ja: 'わたしをタップしてみて！',
    sub: t('onboarding.steps.companion'),
    // La compañera ocupa media pantalla: se resalta solo su centro
    shrink: 0.45,
  },
])

const open = ref(false)
const index = ref(0)
const rects = ref([])
const viewport = ref({ w: 0, h: 0 })
const dialog = useTemplateRef('dialog')
const nextBtn = useTemplateRef('nextBtn')

const step = computed(() => steps.value[index.value])
const isLast = computed(() => index.value === steps.value.length - 1)
const PAD = 8

function measure() {
  viewport.value = { w: window.innerWidth, h: window.innerHeight }
  rects.value = step.value.targets
    .map((sel) => document.querySelector(sel)?.getBoundingClientRect())
    .filter((r) => r && r.width > 0)
    .map((r) => {
      const k = step.value.shrink ?? 1
      const w = r.width * k
      const h = r.height * k
      const x = r.left + (r.width - w) / 2
      const y = r.top + (r.height - h) / 2
      return { x: x - PAD, y: y - PAD, w: w + PAD * 2, h: h + PAD * 2 }
    })
}

// El globo va encima o debajo del primer elemento resaltado (donde haya más sitio),
// o a su izquierda si el paso lo pide
const placement = computed(() => {
  const r = rects.value[0]
  if (!r) return 'center'
  if (step.value.place === 'left') return 'left'
  return r.y > viewport.value.h - (r.y + r.h) ? 'above' : 'below'
})
const bubbleStyle = computed(() => {
  const r = rects.value[0]
  const { w, h } = viewport.value
  switch (placement.value) {
    case 'left':
      return { top: `${r.y}px`, right: `${w - r.x + 4}px`, left: '0' }
    case 'above':
      return { bottom: `${h - r.y + 16}px` }
    case 'below':
      return { top: `${r.y + r.h + 16}px` }
    default:
      return { top: '50%', transform: 'translateY(-50%)' }
  }
})
const bubbleTail = computed(() => ({ above: 'bottom', below: 'top' })[placement.value] ?? 'none')

async function goTo(i) {
  index.value = i
  await nextTick()
  measure()
  nextBtn.value?.focus()
}

function next() {
  if (isLast.value) finish()
  else goTo(index.value + 1)
}

function prev() {
  if (index.value > 0) goTo(index.value - 1)
}

function finish() {
  open.value = false
  markTourDone()
}

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    finish()
  } else if (event.key === 'ArrowRight') next()
  else if (event.key === 'ArrowLeft') prev()
  else if (event.key === 'Tab') {
    // El foco no sale del tour
    const items = [...(dialog.value?.querySelectorAll('button') ?? [])]
    if (!items.length) return
    const i = items.indexOf(document.activeElement)
    const j = event.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length
    event.preventDefault()
    items[j].focus()
  }
}

let timer = null
let previousFocus = null
onMounted(() => {
  if (tourDone.value) return
  // Espera a que se pinte ホーム (y la barra inferior) antes de medir
  timer = setTimeout(async () => {
    previousFocus = document.activeElement
    open.value = true
    await goTo(0)
  }, 700)
  window.addEventListener('resize', measure)
})

watch(open, (isOpen) => {
  if (!isOpen) previousFocus?.focus?.()
})

onUnmounted(() => {
  clearTimeout(timer)
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
      leave-active-class="transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        ref="dialog"
        class="fixed inset-0 z-50"
        role="dialog"
        aria-modal="true"
        :aria-label="t('onboarding.label')"
        @keydown="onKeydown"
      >
        <!-- Velo con huecos sobre los elementos del paso. Tocarlo avanza. -->
        <svg class="absolute inset-0 size-full" aria-hidden="true" @click="next">
          <defs>
            <mask id="tour-mask">
              <rect width="100%" height="100%" fill="white" />
              <rect
                v-for="(r, i) in rects"
                :key="i"
                :x="r.x"
                :y="r.y"
                :width="r.w"
                :height="r.h"
                rx="24"
                fill="black"
                class="transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="rgb(11 20 48 / 0.62)" mask="url(#tour-mask)" />
          <rect
            v-for="(r, i) in rects"
            :key="`ring-${i}`"
            :x="r.x"
            :y="r.y"
            :width="r.w"
            :height="r.h"
            rx="24"
            fill="none"
            stroke="white"
            stroke-width="2.5"
            class="transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          />
        </svg>

        <!-- Globo de la compañera + controles -->
        <div class="pointer-events-none absolute inset-x-0 px-4" :class="placement === 'left' && 'pr-0'" :style="bubbleStyle">
          <div class="pointer-events-auto mx-auto flex max-w-sm flex-col gap-3">
            <CompanionBubble
              :key="step.id"
              :ja="step.ja"
              :sub="step.sub"
              :name="companionName"
              :tail="bubbleTail"
              :class="placement === 'above' ? 'order-2' : 'order-1'"
            />
            <div :class="['flex items-center gap-2', placement === 'above' ? 'order-1' : 'order-2']">
              <button
                type="button"
                class="panel min-h-11 rounded-full px-4 text-sm font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                @click="finish"
              >
                {{ t('onboarding.skip') }}
              </button>
              <span class="flex flex-1 justify-center gap-1.5" aria-hidden="true">
                <span
                  v-for="(s, i) in steps"
                  :key="s.id"
                  :class="['h-2 rounded-full transition-all duration-300', i === index ? 'w-5 bg-white' : 'w-2 bg-white/50']"
                />
              </span>
              <span class="sr-only" aria-live="polite">{{ t('onboarding.stepOf', { n: index + 1, total: steps.length }) }}</span>
              <button
                ref="nextBtn"
                type="button"
                class="ribbon ribbon-sky min-h-11 px-5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-white"
                @click="next"
              >
                {{ isLast ? t('onboarding.done') : t('onboarding.next') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
