<script setup>
// Mapa de capítulos y listas de vocabulario (como el mapa de fases de un juego).
// Contrato:
//  - props: tree ({ folders: [{ name, folders, items }], items: string[] }, requerido)
//  - v-model: categoría seleccionada (string)
// Dos niveles: en la raíz, los capítulos (carpetas de origen, con nombre legible) y las listas
// sueltas o propias; dentro de un capítulo, sus listas y, si tiene subcarpetas, cada una como
// sección de la misma página (nunca un tercer nivel). Cada lista muestra su número de nivel,
// las estrellas de su mejor resultado, hace cuánto se jugó y cuántas palabras esperan repaso.
// Los nombres internos (claves de guardado) no cambian: solo se traduce cómo se muestran.
import { ref, computed, watch, nextTick } from 'vue'
import { Search, ChevronRight, ChevronLeft, BookOpen, Check, Star, X } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { useCategoriesStore } from '@/stores/categories'
import { useProgressStore } from '@/stores/progress'
import { folderDisplay, listDisplay, starsFor } from '@/components/words/vocab'

const { t, locale } = useI18n()
const props = defineProps({
  tree: { type: Object, required: true },
})
const value = defineModel({ type: String, default: '' })

const categories = useCategoriesStore()
const progress = useProgressStore()

// Capítulo abierto ('' = raíz). Solo hay un nivel de profundidad navegable.
const chapter = ref('')
const query = ref('')

const chapterNode = computed(() => props.tree.folders.find((f) => f.name === chapter.value) ?? null)

// Si el árbol cambia y el capítulo deja de existir, volver a la raíz
watch(
  () => props.tree,
  () => {
    if (chapter.value && !chapterNode.value) chapter.value = ''
  },
)

const wordCount = (name) => categories.allCategories[name]?.length ?? 0
const folderName = (name) => {
  const f = folderDisplay(name)
  return f.key ? t(f.key) : name
}

// Todas las listas de un nodo y sus subcarpetas
function leavesOf(node) {
  return [...node.items, ...node.folders.flatMap(leavesOf)]
}

// "hoy", "ayer", "hace 3 días"… en el idioma de la interfaz
function playedAgo(ts) {
  if (!ts) return ''
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((start(new Date()) - start(new Date(ts))) / 86_400_000)
  const rtf = new Intl.RelativeTimeFormat(locale.value, { numeric: 'auto' })
  return rtf.format(-Math.max(0, days), 'day')
}

function itemRow(name, where = []) {
  const stats = progress.listStats(name)
  const played = Boolean(stats?.lastTotal)
  const d = listDisplay(name, t)
  return {
    type: 'item',
    name,
    stage: d.stage,
    title: d.title,
    words: wordCount(name),
    played,
    stars: played ? starsFor(stats.best ?? 0, stats.lastTotal) : 0,
    best: played ? { best: Math.min(stats.best ?? 0, stats.lastTotal), total: stats.lastTotal } : null,
    ago: played ? playedAgo(stats.lastPlayed) : '',
    review: stats?.review?.length ?? 0,
    where,
  }
}

function chapterRow(f) {
  const leaves = leavesOf(f)
  const stats = leaves.map((n) => progress.listStats(n))
  return {
    type: 'chapter',
    name: f.name,
    ja: folderDisplay(f.name).ja,
    title: folderName(f.name),
    lists: leaves.length,
    played: stats.filter((s) => s?.lastTotal).length,
    review: stats.reduce((acc, s) => acc + (s?.review?.length ?? 0), 0),
  }
}

// Bloques que se pintan: cada uno con un encabezado opcional y sus filas
const sections = computed(() => {
  if (searching.value) return [{ id: 'search', rows: searchRows.value }]
  const node = chapterNode.value
  if (!node) {
    return [
      { id: 'chapters', rows: props.tree.folders.map(chapterRow) },
      { id: 'loose', rows: props.tree.items.map((n) => itemRow(n, [])) },
    ].filter((s) => s.rows.length)
  }
  return [
    { id: 'main', rows: node.items.map((n) => itemRow(n, [node.name])) },
    ...node.folders.map((f) => ({
      id: `sub:${f.name}`,
      heading: { ja: folderDisplay(f.name).ja, title: folderName(f.name) },
      rows: leavesOf(f).map((n) => itemRow(n, [node.name, f.name])),
    })),
  ].filter((s) => s.rows.length)
})

// Todas las listas con el capítulo donde viven (para la búsqueda global)
const allLeaves = computed(() => {
  const out = []
  const walk = (node, segments) => {
    node.items.forEach((name) => out.push({ name, path: segments }))
    node.folders.forEach((f) => walk(f, [...segments, f.name]))
  }
  walk(props.tree, [])
  return out
})

const searching = computed(() => query.value.trim() !== '')

// Coincidencias por nombre interno, nombre visible o capítulo: primero las que empiezan por el texto
const searchRows = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  const starts = []
  const contains = []
  for (const leaf of allLeaves.value) {
    const names = [leaf.name, listDisplay(leaf.name, t).title].map((s) => s.toLowerCase())
    const where = leaf.path.flatMap((s) => [s, folderName(s)]).map((s) => s.toLowerCase())
    if (names.some((n) => n.startsWith(q))) starts.push(leaf)
    else if ([...names, ...where].some((n) => n.includes(q))) contains.push(leaf)
  }
  return [...starts, ...contains].slice(0, 60).map((l) => itemRow(l.name, l.path))
})

const noResults = computed(() => searching.value && searchRows.value.length === 0)

// Botones de lista por nombre, para traer la elegida a la vista
const itemEls = new Map()
const setItemEl = (name, el) => (el ? itemEls.set(name, el) : itemEls.delete(name))

const scrollToSelected = async () => {
  await nextTick()
  itemEls.get(value.value)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}

const openChapter = (name) => {
  chapter.value = name
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goRoot = () => {
  chapter.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleRowClick(row) {
  if (row.type === 'chapter') {
    openChapter(row.name)
    return
  }
  // Desde la búsqueda: abrir su capítulo para verla en contexto
  if (searching.value) {
    chapter.value = row.where[0] ?? ''
    query.value = ''
  }
  if (row.name !== value.value) value.value = row.name
  scrollToSelected()
}

// Enter en la búsqueda elige la primera coincidencia
function handleSearchEnter() {
  const first = searchRows.value[0]
  if (first) handleRowClick(first)
}

// Al fijar el valor desde fuera, abrir su capítulo y traerlo a la vista
watch(
  [value, () => props.tree],
  () => {
    if (!value.value || searching.value) return
    const leaf = allLeaves.value.find((l) => l.name === value.value)
    if (leaf) chapter.value = leaf.path[0] ?? ''
    scrollToSelected()
  },
  { immediate: true },
)
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- Búsqueda en todos los capítulos -->
    <div class="panel relative flex h-12 items-center">
      <Search class="pointer-events-none absolute left-4 size-[1.125rem] text-muted-foreground" aria-hidden="true" />
      <input
        v-model="query"
        type="search"
        enterkeyhint="search"
        :placeholder="t('words.browser.search')"
        :aria-label="t('words.browser.searchLabel')"
        class="h-full w-full min-w-0 rounded-[inherit] bg-transparent pr-12 pl-11 text-base font-bold text-foreground outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
        @keydown.enter.prevent="handleSearchEnter"
      />
      <button
        v-if="searching"
        type="button"
        class="absolute right-0.5 grid size-11 place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring outline-none"
        :aria-label="t('words.browser.clearSearch')"
        @click="query = ''"
      >
        <X class="size-5" />
      </button>
    </div>

    <!-- Capítulo abierto: volver a los capítulos y su nombre -->
    <nav v-if="!searching && chapterNode" :aria-label="t('words.browser.pathLabel')" class="flex min-w-0 items-center gap-2">
      <button
        type="button"
        class="panel flex min-h-11 shrink-0 items-center gap-1 py-1 pr-3.5 pl-2 text-sm font-extrabold text-primary outline-none active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="t('words.browser.back', { name: t('words.browser.root') })"
        @click="goRoot"
      >
        <ChevronLeft class="size-5 shrink-0" :stroke-width="2.5" />
        {{ t('words.browser.root') }}
      </button>
      <h2 class="min-w-0 truncate text-base font-extrabold text-foreground [text-shadow:0_1px_0_rgb(255_255_255/0.35)] dark:[text-shadow:none]">
        {{ folderName(chapterNode.name) }}
      </h2>
    </nav>

    <p v-if="noResults" class="panel px-4 py-4 text-sm font-bold text-muted-foreground">
      {{ t('words.browser.noResults', { q: query.trim() }) }}
    </p>

    <template v-else>
    <section v-for="section in sections" :key="section.id" class="flex flex-col gap-2">
      <h3 v-if="section.heading" class="flex items-baseline gap-2 px-1 pt-1">
        <span lang="ja" class="text-base leading-tight font-extrabold text-foreground">{{ section.heading.ja }}</span>
        <span class="text-sm font-bold text-muted-foreground">{{ section.heading.title }}</span>
      </h3>

      <ul class="panel divide-y divide-border/70 overflow-hidden">
        <li v-for="row in section.rows" :key="`${row.type}:${row.name}`">
          <!-- Capítulo: gema con su nombre en japonés, cuántas listas lleva jugadas y repasos -->
          <button
            v-if="row.type === 'chapter'"
            type="button"
            class="flex min-h-16 w-full items-center gap-3 px-3 py-2.5 text-left outline-none transition-colors hover:bg-primary/6 focus-visible:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-primary/15"
            @click="handleRowClick(row)"
          >
            <span
              lang="ja"
              class="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-[#6c50dc] to-[#5639c4] text-[0.8125rem] leading-none font-extrabold text-white shadow-[inset_0_-3px_0_rgb(0_0_0/0.16),inset_0_2px_0_rgb(255_255_255/0.4)]"
              aria-hidden="true"
            >
              {{ row.ja }}
              <span v-if="row.review" class="due-dot -top-0.5 -right-0.5" />
            </span>
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate text-[0.9375rem] leading-snug font-extrabold text-foreground">{{ row.title }}</span>
              <span class="truncate text-xs font-bold text-muted-foreground">
                {{ t('words.browser.lists', { n: row.lists }, row.lists) }} ·
                {{ t('words.browser.chapterProgress', { done: row.played, n: row.lists }) }}
                <template v-if="row.review"> · {{ t('words.browser.reviewDue', { n: row.review }) }}</template>
              </span>
            </span>
            <ChevronRight class="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </button>

          <!-- Lista: número de nivel, título, estrellas, cuándo se jugó y repasos pendientes -->
          <button
            v-else
            :ref="(el) => setItemEl(row.name, el)"
            type="button"
            :aria-pressed="row.name === value"
            :class="[
              'flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left outline-none transition-colors focus-visible:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-primary/15',
              row.name === value ? 'bg-primary/12' : 'hover:bg-primary/6',
            ]"
            @click="handleRowClick(row)"
          >
            <span
              :class="[
                'grid size-10 shrink-0 place-items-center rounded-full text-sm font-extrabold tabular-nums transition-colors',
                row.name === value
                  ? 'bg-primary text-primary-foreground'
                  : row.played
                    ? 'bg-primary/14 text-primary'
                    : 'bg-[var(--panel)] text-primary shadow-[inset_0_0_0_2px_rgb(20_89_192/0.25)]',
              ]"
              aria-hidden="true"
            >
              <Check v-if="row.name === value" class="size-5" :stroke-width="3" />
              <template v-else-if="row.stage">{{ row.stage }}</template>
              <BookOpen v-else class="size-5" :stroke-width="2.25" />
            </span>

            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span
                :class="[
                  'truncate text-[0.9375rem] leading-snug font-extrabold',
                  row.name === value ? 'text-primary' : 'text-foreground',
                ]"
              >
                {{ row.title }}
              </span>
              <span class="flex min-w-0 items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <span v-if="searching && row.where.length" class="truncate">{{ row.where.map(folderName).join(' › ') }} ·</span>
                <span class="shrink-0">{{ t('words.browser.count', { n: row.words }, row.words) }}</span>
                <template v-if="row.played">
                  <span
                    class="inline-flex shrink-0 items-center"
                    role="img"
                    :aria-label="`${t('words.browser.stars', { n: row.stars })}. ${t('words.browser.bestLabel', row.best)}`"
                    :title="t('words.browser.bestLabel', row.best)"
                  >
                    <Star
                      v-for="i in 3"
                      :key="i"
                      :class="['size-3.5', i <= row.stars ? 'text-[#f0a400]' : 'text-primary/25']"
                      fill="currentColor"
                      :stroke-width="0"
                      aria-hidden="true"
                    />
                  </span>
                  <span class="truncate">{{ row.ago }}</span>
                </template>
                <span v-else class="shrink-0">· {{ t('words.browser.new') }}</span>
              </span>
            </span>

            <!-- Repaso pendiente: el punto rojo de "pendiente" con su número -->
            <span v-if="row.review" class="flex shrink-0 items-center gap-1.5 text-xs font-extrabold text-foreground tabular-nums">
              <span class="due-dot relative" aria-hidden="true" />
              {{ t('words.browser.reviewDue', { n: row.review }) }}
            </span>
            <span v-if="row.name === value" class="sr-only">{{ t('words.browser.selected') }}</span>
          </button>
        </li>
      </ul>
    </section>
    </template>
  </div>
</template>
