<script setup>
// Globo de diálogo de la compañera (el gesto propio de la app): una línea en japonés y,
// debajo, su sentido en el idioma de la interfaz. Reacciona al estado (saludo, racha,
// resultado de una sesión, errores).
//  - props: ja (línea en japonés), sub (traducción / contexto), name (quién habla),
//           tail: 'bottom' | 'top' | 'none' (hacia dónde apunta el pico)
//  - slot "action": botón a la derecha del texto (p. ej. escuchar la línea)
// Furigana: en `ja`, "漢字[かんじ]" se muestra con la lectura encima (<ruby>).
import { computed } from 'vue'

const props = defineProps({
  ja: { type: String, required: true },
  sub: { type: String, default: '' },
  name: { type: String, default: '' },
  tail: { type: String, default: 'bottom' },
})

/** Trozos de la línea: { text } o { text, rt } para los kanji con lectura */
const parts = computed(() => {
  const out = []
  const re = /([\p{Script=Han}々]+)\[([^\]]+)\]/gu
  let last = 0
  for (const m of props.ja.matchAll(re)) {
    if (m.index > last) out.push({ text: props.ja.slice(last, m.index) })
    out.push({ text: m[1], rt: m[2] })
    last = m.index + m[0].length
  }
  if (last < props.ja.length) out.push({ text: props.ja.slice(last) })
  return out
})
</script>

<template>
  <figure class="panel relative px-4 py-3" aria-live="polite">
    <figcaption
      v-if="name"
      class="absolute -top-3 left-4 rounded-full bg-primary px-2.5 py-0.5 text-[0.6875rem] font-extrabold text-primary-foreground shadow-sm"
    >
      {{ name }}
    </figcaption>
    <div class="flex items-start gap-2">
      <div class="min-w-0 flex-1">
        <p lang="ja" class="text-[1.0625rem] leading-[1.7] font-extrabold text-balance">
          <template v-for="(p, i) in parts" :key="i">
            <ruby v-if="p.rt" class="[ruby-align:center]">{{ p.text }}<rt class="text-[0.6875rem] font-bold text-muted-foreground">{{ p.rt }}</rt></ruby>
            <template v-else>{{ p.text }}</template>
          </template>
        </p>
        <p v-if="sub" class="mt-0.5 text-[0.8125rem] leading-snug text-muted-foreground text-pretty">{{ sub }}</p>
      </div>
      <slot name="action" />
    </div>
    <span
      v-if="tail !== 'none'"
      aria-hidden="true"
      :class="[
        'absolute left-1/2 size-4 -translate-x-1/2 rotate-45 bg-[var(--panel)]',
        tail === 'bottom' ? '-bottom-2 shadow-[inset_-1.5px_-1.5px_0_var(--panel-rim)]' : '-top-2 shadow-[inset_1.5px_1.5px_0_var(--panel-rim)]',
      ]"
    />
  </figure>
</template>
