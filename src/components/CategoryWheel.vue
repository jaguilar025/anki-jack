<script setup>
// Contrato:
//  - props: tree ({ folders: [{ name, folders, items }], items: string[] }, requerido)
//  - v-model: categoría seleccionada (string)
// Las carpetas son niveles navegables; los items son categorías seleccionables.
import { ref, computed, watch, nextTick } from 'vue'
import { Search, Folder, ChevronRight, ChevronLeft } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Input } from '@/components/ui/input'

const { t } = useI18n()
const props = defineProps({
  tree: { type: Object, required: true },
})
const value = defineModel({ type: String, default: '' })

// Ruta actual como lista de nombres de carpeta desde la raíz
const path = ref([])
const query = ref('')

const resolveNode = (segments) => {
  let node = props.tree
  for (const name of segments) {
    node = node.folders.find((f) => f.name === name)
    if (!node) return null
  }
  return node
}

const currentNode = computed(() => resolveNode(path.value) ?? props.tree)

// Si el árbol cambia y la ruta deja de existir, volver a la raíz
watch(
  () => props.tree,
  () => {
    if (!resolveNode(path.value)) path.value = []
  },
)

const rows = computed(() => [
  ...currentNode.value.folders.map((f) => ({ type: 'folder', name: f.name, count: countItems(f) })),
  ...currentNode.value.items.map((name) => ({ type: 'item', name })),
])

function countItems(node) {
  return node.items.length + node.folders.reduce((acc, f) => acc + countItems(f), 0)
}

// Todas las categorías con la ruta de carpetas donde viven (para la búsqueda global)
const allLeaves = computed(() => {
  const out = []
  const walk = (node, segments) => {
    node.items.forEach((name) => out.push({ name, path: segments }))
    node.folders.forEach((f) => walk(f, [...segments, f.name]))
  }
  walk(props.tree, [])
  return out
})

// Array indexado por posición en `rows` (un ref="items" en v-for se ordena por montaje, no por índice)
const itemEls = []

const scrollIntoView = (index) => {
  itemEls[index]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}

const sameRoute = (a, b) => a.length === b.length && a.every((s, i) => s === b[i])

const scrollToSelected = async () => {
  await nextTick()
  const idx = rows.value.findIndex((r) => r.type === 'item' && r.name === value.value)
  if (idx >= 0) scrollIntoView(idx)
}

const openFolder = (name) => {
  path.value = [...path.value, name]
  scrollToSelected()
}

const goTo = (depth) => {
  path.value = path.value.slice(0, depth)
  scrollToSelected()
}

const handleSelect = (name) => {
  if (name !== value.value) value.value = name
}

const handleRowClick = (row) => {
  if (row.type === 'folder') openFolder(row.name)
  else handleSelect(row.name)
}

// Busca en todos los niveles la coincidencia más cercana: primero por prefijo,
// luego por inclusión; navega a su carpeta, la selecciona y la trae a la vista.
const handleSearch = (raw) => {
  query.value = raw
  const q = String(raw).trim().toLowerCase()
  if (!q) return
  const leaves = allLeaves.value
  const lowered = leaves.map((l) => l.name.toLowerCase())
  let idx = lowered.findIndex((o) => o.startsWith(q))
  if (idx === -1) idx = lowered.findIndex((o) => o.includes(q))
  if (idx === -1) return
  const leaf = leaves[idx]
  if (!sameRoute(path.value, leaf.path)) path.value = leaf.path
  handleSelect(leaf.name)
}

// Al fijar el valor (desde fuera o por búsqueda), navegar a su carpeta y traerlo a la vista.
watch(
  [value, () => props.tree],
  () => {
    if (!value.value) return
    const visible = currentNode.value.items.includes(value.value)
    if (!visible) {
      const leaf = allLeaves.value.find((l) => l.name === value.value)
      if (leaf) path.value = leaf.path
    }
    scrollToSelected()
  },
  { immediate: true },
)
</script>

<template>
  <div class="flex h-full flex-col gap-3">
    <div class="relative">
      <Search
        class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        :model-value="query"
        :placeholder="t('dashboard.category.search')"
        class="pl-9"
        @update:model-value="handleSearch"
      />
    </div>

    <!-- Migas de pan: nivel actual y acceso a los niveles superiores -->
    <div class="flex min-h-8 items-center gap-1 text-sm text-muted-foreground">
      <button
        v-if="path.length"
        type="button"
        class="flex shrink-0 items-center rounded-md p-1 hover:bg-muted/50 hover:text-foreground"
        :aria-label="t('dashboard.category.back')"
        @click="goTo(path.length - 1)"
      >
        <ChevronLeft class="h-4 w-4" />
      </button>
      <nav class="flex min-w-0 items-center gap-1 overflow-hidden">
        <button
          type="button"
          :class="[
            'shrink-0 rounded px-1 hover:text-foreground',
            !path.length && 'font-medium text-foreground',
          ]"
          @click="goTo(0)"
        >
          {{ t('dashboard.category.root') }}
        </button>
        <template v-for="(segment, i) in path" :key="i">
          <ChevronRight class="h-3 w-3 shrink-0" />
          <button
            type="button"
            :class="[
              'truncate rounded px-1 hover:text-foreground',
              i === path.length - 1 && 'font-medium text-foreground',
            ]"
            @click="goTo(i + 1)"
          >
            {{ segment }}
          </button>
        </template>
      </nav>
    </div>

    <!-- Wrapper que ocupa el espacio restante. En desktop la lista va en
         absolute para no aportar altura y así la fila del grid la define la
         columna de ModeCards; en móvil usa una altura fija. -->
    <div class="relative h-64 min-h-0 md:h-auto md:flex-1">
      <div
        class="absolute inset-0 overflow-y-auto rounded-lg border border-border/50 bg-background/30 p-1"
      >
        <div class="flex flex-col gap-1">
          <button
            v-for="(row, i) in rows"
            :key="`${row.type}:${row.name}`"
            :ref="(el) => (itemEls[i] = el)"
            type="button"
            :class="`relative w-full rounded-md px-3 py-2 text-center text-base transition-colors ${
              row.type === 'item' && row.name === value
                ? 'border-y-2 border-primary/60 bg-primary/5 font-medium text-primary'
                : row.type === 'folder'
                  ? 'text-foreground hover:bg-muted/50'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
            }`"
            @click="handleRowClick(row)"
          >
            <template v-if="row.type === 'folder'">
              <Folder class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
              <span class="block truncate px-6">{{ row.name }}</span>
              <span
                class="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1 text-xs text-muted-foreground"
              >
                {{ row.count }}
                <ChevronRight class="h-4 w-4" />
              </span>
            </template>
            <span v-else class="block truncate">{{ row.name }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
