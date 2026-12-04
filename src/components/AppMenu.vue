<script setup>
// Menú principal (hoja lateral derecha) abierto desde el botón redondo del HUD.
// Secciones: compañera (ficha: cuerpo + voz), preferencias, datos,
// zona de peligro (eliminar datos, con confirmación) e información ("Acerca de").
//  - emits: study-list-uploaded(categorías) al subir una lista de estudio
//  - los atributos (class…) van al botón que lo abre
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  ChevronRight,
  Download,
  FileUp,
  Info,
  Loader2,
  Menu,
  Mic,
  Moon,
  Shirt,
  Trash2,
  Upload,
  VolumeX,
  X,
} from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import ClearAudioCache from '@/components/ClearAudioCache.vue'
import AboutDialog from '@/components/AboutDialog.vue'
import CompanionSheet from '@/components/shell/CompanionSheet.vue'
import { useCompanion } from '@/composables/useCompanion'
import { useTheme } from '@/composables/useTheme'
import { useDataActions } from '@/composables/useDataActions'
import { CHANGE_COMPANION_QUERY } from '@/composables/useOnboarding'
import { SUPPORTED_LOCALES, setLocale } from '@/i18n'

defineOptions({ inheritAttrs: false })
const emit = defineEmits(['study-list-uploaded'])

const { t, locale } = useI18n()
const router = useRouter()
const { name: companionName, cvName } = useCompanion()
const { isDark, toggleDark } = useTheme()
const { exportProgress, importProgress, clearAllData, uploadStudyList, isUploading } = useDataActions()

const open = ref(false)
const showAudioCache = ref(false)
const showAbout = ref(false)
const showClear = ref(false)
const showProfile = ref(false)

const dialogs = { audioCache: showAudioCache, about: showAbout, clear: showClear, profile: showProfile }

/** Cierra la hoja antes de abrir un diálogo (evita que compitan por el foco) */
async function openDialog(name) {
  open.value = false
  await nextTick()
  dialogs[name].value = true
}

function go(to) {
  open.value = false
  router.push(to)
}

async function onUpload() {
  const data = await uploadStudyList()
  if (data) {
    emit('study-list-uploaded', data)
    open.value = false
  }
}

// Filas de 44 px: toda la fila es la zona táctil
const row =
  'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[0.9375rem] font-bold outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50'
const group = 'panel flex flex-col p-1.5'
const heading = 'px-2 pb-1.5 text-sm font-bold text-muted-foreground'
</script>

<template>
  <Sheet v-model:open="open">
    <SheetTrigger as-child>
      <button
        type="button"
        v-bind="$attrs"
        class="panel grid size-12 place-items-center rounded-full text-foreground outline-none transition-transform active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="t('menu.open')"
      >
        <Menu class="size-6" :stroke-width="2.5" />
      </button>
    </SheetTrigger>

    <SheetContent
      side="right"
      class="w-[min(22rem,88vw)] gap-0 overflow-y-auto border-0 bg-background p-0 [&>button.absolute]:hidden"
    >
      <div class="pt-safe sticky top-0 z-10 flex items-center gap-2 bg-background/95 px-4 pb-2 backdrop-blur">
        <SheetTitle class="flex-1 text-lg font-extrabold">{{ t('menu.title') }}</SheetTitle>
        <SheetDescription class="sr-only">{{ t('menu.title') }}</SheetDescription>
        <SheetClose
          class="grid size-11 place-items-center rounded-full outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          :aria-label="t('common.close')"
        >
          <X class="size-5" :stroke-width="2.5" />
        </SheetClose>
      </div>

      <div class="flex flex-col gap-6 px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <!-- Compañera -->
        <section aria-labelledby="menu-companion">
          <h3 id="menu-companion" :class="heading">{{ t('menu.sections.companion') }}</h3>
          <div :class="group">
            <button type="button" :class="[row, 'py-1.5']" @click="openDialog('profile')">
              <Shirt class="size-5 shrink-0" :stroke-width="2.25" />
              <span class="flex min-w-0 flex-1 flex-col leading-tight">
                <span>{{ t('menu.profile.open') }}</span>
                <span lang="ja" class="truncate text-xs font-bold text-muted-foreground">{{ companionName }}</span>
              </span>
              <ChevronRight class="size-4 shrink-0 text-muted-foreground" />
            </button>
            <button
              type="button"
              :class="[row, 'py-1.5']"
              @click="go({ path: '/', query: { [CHANGE_COMPANION_QUERY]: '1' } })"
            >
              <Mic class="size-5 shrink-0" :stroke-width="2.25" />
              <span class="flex min-w-0 flex-1 flex-col leading-tight">
                <span>{{ t('menu.profile.changeVoice') }}</span>
                <span class="truncate text-xs font-bold text-muted-foreground">CV <span lang="ja">{{ cvName }}</span></span>
              </span>
              <ChevronRight class="size-4 shrink-0 text-muted-foreground" />
            </button>
          </div>
        </section>

        <!-- Preferencias -->
        <section aria-labelledby="menu-prefs">
          <h3 id="menu-prefs" :class="heading">{{ t('menu.sections.preferences') }}</h3>
          <div :class="group">
            <label :class="[row, 'cursor-pointer']">
              <Moon class="size-5 shrink-0" :stroke-width="2.25" />
              <span class="flex-1">{{ t('menu.theme') }} · {{ isDark ? t('menu.themeDark') : t('menu.themeLight') }}</span>
              <Switch :model-value="isDark" @update:model-value="toggleDark()" />
            </label>
            <div class="px-3 pt-2 pb-1.5" role="group" :aria-label="t('menu.language')">
              <p class="pb-1.5 text-[0.9375rem] font-bold">{{ t('menu.language') }}</p>
              <div class="grid grid-cols-2 gap-1.5">
                <button
                  v-for="l in SUPPORTED_LOCALES"
                  :key="l.code"
                  type="button"
                  :lang="l.code"
                  :aria-pressed="locale === l.code"
                  :class="[
                    'min-h-11 rounded-xl border-2 px-2 text-sm font-bold whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                    locale === l.code ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-accent',
                  ]"
                  @click="setLocale(l.code)"
                >
                  {{ l.label }}
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Datos -->
        <section aria-labelledby="menu-data">
          <h3 id="menu-data" :class="heading">{{ t('menu.sections.data') }}</h3>
          <div :class="group">
            <button type="button" :class="row" :disabled="isUploading" @click="onUpload">
              <Loader2 v-if="isUploading" class="size-5 shrink-0 animate-spin" />
              <FileUp v-else class="size-5 shrink-0" :stroke-width="2.25" />
              {{ t('dashboard.upload.label') }}
            </button>
            <button type="button" :class="row" @click="exportProgress">
              <Download class="size-5 shrink-0" :stroke-width="2.25" /> {{ t('dashboard.data.export') }}
            </button>
            <button type="button" :class="row" @click="importProgress">
              <Upload class="size-5 shrink-0" :stroke-width="2.25" /> {{ t('dashboard.data.import') }}
            </button>
            <button type="button" :class="row" @click="openDialog('audioCache')">
              <VolumeX class="size-5 shrink-0" :stroke-width="2.25" /> {{ t('dashboard.audioCache.button') }}
            </button>
          </div>
        </section>

        <!-- Zona de peligro: separada del resto y con confirmación -->
        <section aria-labelledby="menu-danger">
          <h3 id="menu-danger" :class="heading">{{ t('menu.sections.danger') }}</h3>
          <div class="flex flex-col rounded-[1.375rem] border-2 border-destructive/40 p-1.5">
            <button
              type="button"
              :class="[row, 'py-1.5 text-destructive hover:bg-destructive/10']"
              @click="openDialog('clear')"
            >
              <Trash2 class="size-5 shrink-0" :stroke-width="2.25" />
              <span class="flex min-w-0 flex-1 flex-col leading-tight">
                <span>{{ t('menu.danger.clear') }}</span>
                <span class="text-xs font-bold text-muted-foreground">{{ t('menu.danger.clearDesc') }}</span>
              </span>
            </button>
          </div>
        </section>

        <!-- Información -->
        <section aria-labelledby="menu-about">
          <h3 id="menu-about" :class="heading">{{ t('menu.sections.about') }}</h3>
          <div :class="group">
            <button type="button" :class="row" @click="openDialog('about')">
              <Info class="size-5 shrink-0" :stroke-width="2.25" /> {{ t('menu.about') }}
            </button>
          </div>
        </section>
      </div>
    </SheetContent>
  </Sheet>

  <ClearAudioCache v-model:open="showAudioCache" :show-trigger="false" />
  <AboutDialog v-model:open="showAbout" />
  <CompanionSheet v-model:open="showProfile" />

  <!-- Confirmar "Eliminar datos" -->
  <Dialog v-model:open="showClear">
    <DialogContent class="sm:max-w-md" role="alertdialog">
      <DialogHeader>
        <DialogTitle>{{ t('menu.danger.confirmTitle') }}</DialogTitle>
        <DialogDescription>{{ t('menu.danger.confirmDesc') }}</DialogDescription>
      </DialogHeader>
      <DialogFooter class="gap-2">
        <Button variant="outline" class="min-h-11" @click="showClear = false">{{ t('common.cancel') }}</Button>
        <Button variant="destructive" class="min-h-11" @click="clearAllData">
          <Trash2 class="size-4" /> {{ t('menu.danger.confirm') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
