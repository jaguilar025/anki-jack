<script setup>
// ホーム: la compañera a escenario completo, el HUD (su ficha, nivel, racha) arriba y
// "続きから" sobre la barra inferior (las áreas están en la barra).
import { computed, defineAsyncComponent, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Flame, Play, RotateCcw, UserRound } from '@lucide/vue'
import AvatarStage from '@/components/avatar/AvatarStage.vue'
import AppMenu from '@/components/AppMenu.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import FirstRunTips from '@/components/shell/FirstRunTips.vue'
import CompanionSheet from '@/components/shell/CompanionSheet.vue'
import { useAvatarModel } from '@/composables/useAvatarModel'
import { useCompanion } from '@/composables/useCompanion'
import { useProgressStore } from '@/stores/progress'
import { usePracticeStore } from '@/stores/practice'
import { useCategoriesStore } from '@/stores/categories'
import { listLabel } from '@/components/words/vocab'

const Live2DStage = defineAsyncComponent(() => import('@/components/avatar/Live2DStage.vue'))

const router = useRouter()
const { t } = useI18n()
const progress = useProgressStore()
const practice = usePracticeStore()
const categories = useCategoriesStore()
const { model, error: avatarError, download, settings, retry } = useAvatarModel()
const { body, name: companionName, cvName } = useCompanion()
const stage = useTemplateRef('stage')
const showProfile = ref(false)
const previewFailed = ref(false)

/** Primera lista para quien empieza: vocabulario básico (N5) */
const STARTER_LIST = 'JLRC 1 - General Vocabulary'

// Última lista: la de la última sesión terminada o, si no, la última elegida
const lastList = computed(() => {
  const name = progress.stats.lastCategory || practice.lastCategory
  return name && categories.allCategories[name] ? name : ''
})

const levelPct = computed(() => Math.round((progress.level.into / progress.level.needed) * 100))

function greetingJa() {
  const h = new Date().getHours()
  if (h < 5 || h >= 18) return 'こんばんは！'
  if (h < 11) return 'おはよう！'
  return 'こんにちは！'
}

// El globo cambia según el estado del día
const bubble = computed(() => {
  const today = progress.todayStats
  if (avatarError.value) {
    return { ja: 'あれ？うまく出[で]られない…', sub: t('home.bubble.avatarError') }
  }
  if (progress.studiedToday) {
    return {
      ja: '今日[きょう]もおつかれさま！',
      sub: t('home.bubble.done', { cards: today.cards, xp: today.xp }),
    }
  }
  if (progress.streak > 0) {
    return {
      ja: `${progress.streak}日[にち]連続[れんぞく]！今日[きょう]もつなげよう`,
      sub: t('home.bubble.keepStreak', { n: progress.streak }),
    }
  }
  if (lastList.value) {
    return { ja: `${greetingJa()} 続[つづ]きをやろう`, sub: t('home.bubble.resume') }
  }
  return { ja: `${greetingJa()} いっしょに始[はじ]めよう`, sub: t('home.bubble.first') }
})

// Pila de repaso: la lista con más palabras falladas pendientes
const review = computed(() => {
  const entries = Object.entries(progress.reviewPile.byList).filter(([cat]) => categories.allCategories[cat])
  if (!entries.length) return null
  const [category] = entries.sort((a, b) => b[1] - a[1])[0]
  return { category, total: entries.reduce((n, [, c]) => n + c, 0) }
})

const starter = computed(() => (categories.allCategories[STARTER_LIST] ? STARTER_LIST : ''))

function onContinue() {
  const list = lastList.value || starter.value
  if (list) router.push(practice.studyRoute(list))
  else router.push('/words/vocab')
}

function onReview() {
  if (!review.value) return
  router.push(practice.reviewRoute(review.value.category))
}

// Tocar a la compañera: reacciona (la escena ya hace su gesto por zona)
function onAvatarTap() {
  stage.value?.setEmotion?.('happy', { intensity: 0.8, resetAfter: 1500 })
}
</script>

<template>
  <main class="bg-sky-world relative isolate flex min-h-dvh flex-col overflow-hidden">
    <h1 lang="ja" class="sr-only">ホーム · {{ companionName }}</h1>

    <!-- Luna de noche, solo en ホーム (detrás de la compañera) -->
    <div
      class="pointer-events-none absolute top-[15%] left-[84%] -z-20 hidden size-[168px] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_246_220/0.92)_0_13px,rgb(255_246_220/0.16)_14px,rgb(255_246_220/0.05)_40px,transparent_84px)] dark:block"
      aria-hidden="true"
    />

    <!-- La compañera, a escenario completo detrás del HUD -->
    <div class="absolute inset-x-0 top-14 bottom-32 -z-10" aria-hidden="true" data-companion-stage>
      <AvatarStage
        v-if="model?.format === 'vrm'"
        ref="stage"
        :model-url="model.url"
        :lighting="settings.vrmLighting"
        @tap="onAvatarTap"
      />
      <Live2DStage
        v-else-if="model?.format === 'live2d'"
        ref="stage"
        :source="model.blob"
        :look="settings.live2dLook"
        @tap="onAvatarTap"
      />
    </div>
    <!-- Tocar a la compañera también con teclado / lector de pantalla -->
    <button
      type="button"
      class="sr-only focus-visible:not-sr-only focus-visible:panel focus-visible:absolute focus-visible:top-1/3 focus-visible:left-1/2 focus-visible:z-20 focus-visible:-translate-x-1/2 focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-bold"
      @click="onAvatarTap"
    >
      {{ t('home.tapCompanion', { name: companionName }) }}
    </button>

    <!-- HUD superior: ficha de la compañera (nivel), racha, menú -->
    <header class="pt-safe relative z-10 px-3">
      <div class="mx-auto flex max-w-md items-center gap-2">
        <button
          type="button"
          class="panel flex min-w-0 flex-1 items-center gap-2 py-1.5 pr-3 pl-1.5 text-left outline-none transition-transform active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
          :aria-label="t('home.openProfile', { name: companionName, cv: cvName })"
          data-profile-chip
          @click="showProfile = true"
        >
          <span class="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/12 ring-2 ring-white">
            <img
              v-if="body.preview && !previewFailed"
              :src="body.preview"
              alt=""
              class="size-full scale-150 object-cover object-[50%_12%]"
              @error="previewFailed = true"
            />
            <UserRound v-else class="size-5 text-primary" :stroke-width="2.5" />
          </span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="flex min-w-0 items-baseline gap-1.5 leading-tight">
              <span lang="ja" class="truncate text-sm font-extrabold">{{ companionName }}</span>
              <span class="min-w-0 shrink-[3] truncate text-[0.6875rem] font-bold text-muted-foreground">
                CV <span lang="ja">{{ cvName }}</span>
              </span>
            </span>
            <span class="mt-1 flex items-center gap-1.5">
              <span class="text-[0.6875rem] leading-none font-extrabold text-primary">Lv.{{ progress.level.level }}</span>
              <span
                class="h-1.5 flex-1 overflow-hidden rounded-full bg-primary/15"
                role="progressbar"
                :aria-valuenow="progress.level.into"
                :aria-valuemax="progress.level.needed"
                :aria-label="t('home.levelLabel', { level: progress.level.level, into: progress.level.into, needed: progress.level.needed })"
              >
                <span
                  class="block h-full rounded-full bg-[linear-gradient(90deg,#ffd45a,#ffad1f)] transition-[width] duration-700 ease-out"
                  :style="{ width: `${levelPct}%` }"
                />
              </span>
              <span class="text-[0.6875rem] leading-none font-bold text-muted-foreground tabular-nums" aria-hidden="true">
                {{ progress.level.into }}/{{ progress.level.needed }}
              </span>
            </span>
          </span>
        </button>

        <div
          :class="[
            'flex h-12 shrink-0 items-center gap-1 px-3',
            progress.streak > 0 ? 'ribbon-gold rounded-[1.375rem] min-h-0 px-3' : 'panel',
          ]"
          :title="t('home.streakLabel', { n: progress.streak })"
        >
          <Flame
            :class="['size-5', progress.streak > 0 ? 'text-[var(--gold-ink)]' : 'text-muted-foreground']"
            :fill="progress.streak > 0 ? 'currentColor' : 'none'"
            :stroke-width="2"
          />
          <span class="text-base font-extrabold tabular-nums" aria-hidden="true">{{ progress.streak }}</span>
          <span lang="ja" :class="['text-xs font-bold', progress.streak > 0 ? '' : 'text-muted-foreground']" aria-hidden="true">日</span>
          <span class="sr-only">{{ t('home.streakLabel', { n: progress.streak }) }}</span>
        </div>

        <AppMenu class="shrink-0" />
      </div>
    </header>

    <!-- Descarga del avatar -->
    <p
      v-if="download !== null && !avatarError"
      class="panel relative z-10 mx-auto mt-24 max-w-[16rem] px-4 py-2 text-center text-xs text-muted-foreground"
      role="status"
    >
      {{ t('home.avatarDownloading', { pct: download > 0 ? Math.round(download * 100) : '…' }) }}
    </p>

    <!-- Globo + 続きから, justo sobre la barra (la cámara elevada del centro roza su borde inferior) -->
    <section class="relative z-10 mt-auto px-3 pb-nav">
      <div class="mx-auto flex max-w-md flex-col gap-3">
        <CompanionBubble :ja="bubble.ja" :sub="bubble.sub" :name="companionName" tail="top" />
        <button v-if="avatarError" type="button" class="panel flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-bold" @click="retry">
          <RotateCcw class="size-4" :stroke-width="2.5" /> {{ t('home.retryAvatar') }}
        </button>
        <div class="flex gap-2">
          <button type="button" class="ribbon min-w-0 flex-1 text-left" @click="onContinue">
            <Play class="size-5 shrink-0" fill="currentColor" :stroke-width="0" />
            <span class="flex min-w-0 flex-1 flex-col leading-tight">
              <span lang="ja" class="text-base">{{ lastList ? '続きから' : 'はじめる' }}</span>
              <span class="truncate text-xs font-bold opacity-90">
                {{ lastList ? listLabel(lastList, t) : starter ? t('home.starter') : t('home.pickFirstList') }}
              </span>
            </span>
            <span
              v-if="lastList && progress.listStats(lastList)"
              class="shrink-0 rounded-full bg-white px-2 py-0.5 text-[0.6875rem] font-extrabold text-primary tabular-nums"
            >
              {{ t('home.best', { best: progress.listStats(lastList).best, total: progress.listStats(lastList).lastTotal }) }}
            </span>
          </button>
          <!-- 復習: palabras falladas pendientes -->
          <button
            v-if="review"
            type="button"
            class="panel relative flex w-[4.5rem] shrink-0 flex-col items-center justify-center gap-0.5 outline-none transition-transform active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="t('home.review', { n: review.total })"
            @click="onReview"
          >
            <RotateCcw class="size-5 text-primary" :stroke-width="2.5" />
            <span lang="ja" class="text-xs font-extrabold">復習</span>
            <span class="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1 text-xs font-extrabold text-white tabular-nums ring-2 ring-[var(--panel)] dark:text-navy">
              {{ review.total > 99 ? '99+' : review.total }}
            </span>
          </button>
        </div>
      </div>
    </section>

    <CompanionSheet v-model:open="showProfile" />
    <FirstRunTips />
  </main>
</template>
