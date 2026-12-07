// Cargador de categorías predefinidas.
//
// Todo lo que haya dentro de src/data/categories se descubre automáticamente:
//  - categories.js: categorías "sueltas" que se muestran en el nivel raíz.
//  - Cada carpeta (y subcarpeta) es un nivel de navegación; su nombre se usa tal cual.
//  - Cada archivo .json es una categoría (array de palabras); su nombre es el del
//    archivo sin la extensión y con los guiones bajos cambiados por espacios.
//    Ej.: "ARES Kanjis/Kanjis_ARES_5_&_6.json" -> nivel "ARES Kanjis" > "Kanjis ARES 5 & 6"
//
// Exporta:
//  - categories: mapa plano { [nombre]: Word[] } (lo que usan Study/Table por nombre)
//  - categoryTree: { folders: [{ name, folders, items }], items: string[] }
import { categories as looseCategories } from './categories.js'

const jsonFiles = import.meta.glob('./**/*.json', { eager: true, import: 'default' })

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
const byName = (a, b) => collator.compare(a, b)

const createNode = (name) => ({ name, folders: [], items: [] })

export const toCategoryName = (fileName) =>
  fileName
    .replace(/\.json$/i, '')
    .replace(/_/g, ' ')
    .trim()

export const categories = { ...looseCategories }
export const categoryTree = createNode('')

// Las categorías de categories.js van primero en la raíz, en su orden original
categoryTree.items.push(...Object.keys(looseCategories))

const rootJsonItems = []

for (const [path, words] of Object.entries(jsonFiles)) {
  const segments = path.replace(/^\.\//, '').split('/')
  const name = toCategoryName(segments.pop())

  if (!Array.isArray(words)) {
    console.warn(`[categories] ${path} no contiene un array de palabras; se ignora`)
    continue
  }
  if (name in categories) {
    console.warn(`[categories] nombre de categoría duplicado "${name}" (${path}); se ignora`)
    continue
  }

  let node = categoryTree
  for (const folderName of segments) {
    let child = node.folders.find((f) => f.name === folderName)
    if (!child) {
      child = createNode(folderName)
      node.folders.push(child)
    }
    node = child
  }

  categories[name] = words
  if (node === categoryTree) rootJsonItems.push(name)
  else node.items.push(name)
}

const sortTree = (node) => {
  node.folders.sort((a, b) => byName(a.name, b.name))
  node.folders.forEach(sortTree)
  if (node !== categoryTree) node.items.sort(byName)
}
sortTree(categoryTree)
categoryTree.items.push(...rootJsonItems.sort(byName))
