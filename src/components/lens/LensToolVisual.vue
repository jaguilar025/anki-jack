<script setup>
// Muestra de lo que hace cada herramienta de Lens, con glifos reales (明朝):
//  - furigana: 出口 con su lectura encima; words: una palabra remarcada; kanji: un kanji en el visor
//  - props: tool ('furigana' | 'words' | 'kanji'), label (placa con el nombre; opcional), large
defineProps({
  tool: { type: String, required: true },
  label: { type: String, default: '' },
  large: { type: Boolean, default: false },
})
</script>

<template>
  <div
    aria-hidden="true"
    :class="[
      'relative grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#fffdf8] text-[#16234a] ring-1 ring-[#e3d9c6]',
      large ? 'h-36 w-full' : 'h-[5.5rem] w-24',
    ]"
  >
    <div :class="['grid place-items-center', large && 'scale-[1.6]', label && '-translate-y-1']">
      <ruby v-if="tool === 'furigana'" lang="ja" class="font-serif text-[1.75rem] leading-none font-semibold">
        出口<rt class="pb-1 text-[0.6875rem] font-bold text-[#1459c0]">でぐち</rt>
      </ruby>
      <span v-else-if="tool === 'words'" lang="ja" class="font-serif text-xl leading-none font-semibold">
        <span class="rounded-md bg-[#4aa8ff]/25 px-0.5 ring-2 ring-[#4aa8ff]">切符</span>を
      </span>
      <span v-else class="relative grid size-16 place-items-center">
        <span class="absolute inset-0 rounded-lg border-2 border-dashed border-[#4aa8ff]" />
        <span lang="ja" class="font-serif text-[2.75rem] leading-none font-semibold">山</span>
      </span>
    </div>
    <span
      v-if="label"
      lang="ja" class="absolute inset-x-0 bottom-0 truncate bg-[#16234a] px-1 py-0.5 text-center text-[0.6875rem] font-extrabold text-white"
    >
      {{ label }}
    </span>
  </div>
</template>
