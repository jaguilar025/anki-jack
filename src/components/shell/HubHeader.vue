<script setup>
// Encabezado de las pantallas raíz de cada área (単語, 漢字, レンズ): el nombre en japonés,
// como en el anillo de la portada y la barra inferior, más la etiqueta en el idioma de la interfaz.
//  - props: ja (nombre del área en japonés), label (en el idioma de la interfaz), subtitle
//  - slot "actions": botones a la derecha
import { useI18n } from 'vue-i18n'

defineProps({
  ja: { type: String, required: true },
  label: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  /** Ancho máximo del contenido de la pantalla (clase de Tailwind) */
  width: { type: String, default: 'max-w-xl' },
})

const { locale } = useI18n()
</script>

<template>
  <header class="pt-safe sticky top-0 z-30 px-3 pb-2">
    <div :class="['panel mx-auto flex min-h-14 items-center gap-2 py-1.5 pr-1.5 pl-4', width]" >
      <div class="min-w-0 flex-1">
        <h1 class="flex min-w-0 items-baseline gap-2 text-[1.375rem]">
          <span lang="ja" class="text-[1.375rem] leading-none font-extrabold">{{ ja }}</span>
          <span v-if="label && locale !== 'ja'" class="truncate text-sm font-bold text-muted-foreground">{{ label }}</span>
        </h1>
        <p v-if="subtitle" class="mt-0.5 truncate text-xs text-muted-foreground">{{ subtitle }}</p>
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
