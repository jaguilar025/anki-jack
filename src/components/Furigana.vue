<script setup>
// Texto japonés con furigana por kanji (<ruby>).
//  - text + reading: palabra y su lectura en kana; la lectura se reparte entre los kanji
//  - markup: alternativa con marcas "漢字[かんじ]" (burbujas de la compañera)
//  - hideReading: oculta la lectura pero conserva su hueco (el texto no salta al mostrarla)
//  - rtClass: clases de la lectura (tamaño, color)
import { computed } from 'vue'
import { cn } from '@/lib/utils'
import { alignFurigana, parseRubyMarkup } from '@/lib/furigana'

const props = defineProps({
  text: { type: String, default: '' },
  reading: { type: String, default: '' },
  markup: { type: String, default: '' },
  hideReading: { type: Boolean, default: false },
  rtClass: { type: String, default: '' },
})

const parts = computed(() => (props.markup ? parseRubyMarkup(props.markup) : alignFurigana(props.text, props.reading)))
</script>

<template>
  <template v-for="(p, i) in parts" :key="i">
    <ruby v-if="p.rt" class="[ruby-align:center] [ruby-position:over]">{{ p.text }}<rp>(</rp><rt
        :class="cn('leading-none transition-opacity duration-200', hideReading && 'opacity-0', rtClass)"
        :aria-hidden="hideReading ? 'true' : undefined"
      >{{ p.rt }}</rt><rp>)</rp></ruby>
    <template v-else>{{ p.text }}</template>
  </template>
</template>
