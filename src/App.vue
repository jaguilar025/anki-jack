<script setup>
import { computed, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { htmlLang } from '@/i18n'
import { Toaster } from '@/components/ui/sonner'
import BottomNav from '@/components/shell/BottomNav.vue'
import { useTheme } from '@/composables/useTheme'

const { isDark } = useTheme()
const route = useRoute()
const { locale } = useI18n()

// La barra inferior solo aparece en las pantallas raíz de cada área
const showNav = computed(() => Boolean(route.meta.nav))

// <html lang> sigue al idioma de la interfaz (lectores de pantalla, selección de glifos)
watch(locale, (l) => document.documentElement.setAttribute('lang', htmlLang(l)), { immediate: true })
</script>

<template>
  <RouterView />
  <BottomNav v-if="showNav" />
  <Toaster :theme="isDark ? 'dark' : 'light'" rich-colors position="top-center" />
</template>
