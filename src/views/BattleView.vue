<script setup>
// 対戦: duelo multijugador de vocabulario. Por ahora solo anuncia que llega pronto
// (se entra desde Palabras) y ofrece volver.
import { useI18n } from 'vue-i18n'
import { Swords } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import ComingSoon from '@/components/shell/ComingSoon.vue'

const { t } = useI18n()
</script>

<template>
  <main class="bg-sky-world flex min-h-dvh flex-col">
    <AppHeader :title="t('words.battle.title')" back="/words/vocab" />
    <ComingSoon
      :icon="Swords"
      ja="もうすぐ対戦[たいせん]できるよ！"
      :sub="t('words.battle.body')"
      back="/words/vocab"
      :back-label="t('words.battle.back')"
    />
  </main>
</template>
