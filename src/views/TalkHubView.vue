<script setup>
// 会話: dos maneras de conversar. "AIと話す" (charla con la compañera, en japonés) va primero y en
// grande; "通訳" (intérprete en vivo para hablar con una persona real) debajo, aún en pruebas.
// Mismo esquema que el hub de 漢字.
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRight, ChevronRight, MessageCircleHeart } from '@lucide/vue'
import HubHeader from '@/components/shell/HubHeader.vue'
import { useCompanion } from '@/composables/useCompanion'

const { t } = useI18n()
const { name: companionName, body } = useCompanion()

const previewFailed = ref(false)
watch(body, () => (previewFailed.value = false))
</script>

<template>
  <main class="bg-sky-world min-h-dvh pb-nav">
    <HubHeader ja="会話" :label="t('talk.hub.title')" :subtitle="t('talk.hub.subtitle')" />

    <nav :aria-label="t('talk.hub.toolsLabel')" class="mx-auto mt-4 flex max-w-xl flex-col gap-3 px-3">
      <!-- AIと話す: la herramienta principal, con la compañera -->
      <RouterLink to="/avatar-chat" class="panel group flex flex-col gap-4 p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring">
        <div class="flex items-center gap-4">
          <span aria-hidden="true" class="grid size-32 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary/10">
            <img
              v-if="body.preview && !previewFailed"
              :src="body.preview"
              alt=""
              class="size-full object-cover object-top"
              @error="previewFailed = true"
            />
            <span v-else lang="ja" class="text-[4rem] leading-none font-extrabold text-primary">話</span>
          </span>
          <span class="flex min-w-0 flex-col gap-1">
            <span lang="ja" class="text-[1.75rem] leading-none font-extrabold">AIと話す</span>
            <span class="text-base leading-tight font-extrabold">{{ t('talk.hub.ai.name', { name: companionName }) }}</span>
            <span class="text-[0.8125rem] leading-snug text-muted-foreground text-pretty">{{ t('talk.hub.ai.description') }}</span>
          </span>
        </div>
        <span class="ribbon ribbon-sky w-full group-active:translate-y-0.5">
          <MessageCircleHeart class="size-5" :stroke-width="2.25" />
          {{ t('talk.hub.ai.cta') }}
        </span>
      </RouterLink>

      <!-- 通訳: con una persona real (próximamente) -->
      <RouterLink to="/interpret" class="panel flex items-center gap-3 p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring">
        <span aria-hidden="true" class="flex w-24 shrink-0 flex-col gap-1 rounded-2xl bg-primary/10 p-2">
          <span lang="es" class="self-start rounded-lg rounded-bl-sm bg-background px-1.5 py-0.5 text-xs font-bold">¡Hola!</span>
          <span class="flex justify-center text-primary"><ArrowRight class="size-3.5 rotate-90" :stroke-width="3" /></span>
          <span lang="ja" class="self-end rounded-lg rounded-br-sm bg-primary px-1.5 py-0.5 text-xs font-bold text-primary-foreground">
            こんにちは
          </span>
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span lang="ja" class="text-xl leading-tight font-extrabold">通訳</span>
            <span class="rounded-full bg-primary/12 px-2.5 py-1 text-[0.6875rem] font-extrabold text-primary">{{ t('common.soon') }}</span>
          </span>
          <span class="text-sm leading-tight font-extrabold">{{ t('talk.hub.interpret.name') }}</span>
          <span class="text-xs leading-snug text-muted-foreground text-pretty">{{ t('talk.hub.interpret.description') }}</span>
        </span>
        <ChevronRight class="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </RouterLink>
    </nav>
  </main>
</template>
