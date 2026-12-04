<script setup>
// Ficha de la compañera (プロフィール), al tocar su chip en ホーム o desde el menú.
// Dos partes que se eligen por separado, como en los gacha: el cuerpo (modelo + nombre) y
// la voz (CV: personaje de VOICEVOX con su retrato y personalidad).
//  - v-model:open
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Mic, Shirt, UserRound, Volume2, X } from '@lucide/vue'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import AvatarSettingsDialog from '@/components/avatar/AvatarSettingsDialog.vue'
import { useCompanion } from '@/composables/useCompanion'
import { useAudio } from '@/composables/useAudio'
import { CHANGE_COMPANION_QUERY } from '@/composables/useOnboarding'

const open = defineModel('open', { type: Boolean, default: false })

const { t } = useI18n()
const router = useRouter()
const { body, name, customName, rename, cv, cvName } = useCompanion()
const { playAudio, stopAllAudio } = useAudio()

const draft = ref('')
const showBody = ref(false)
const previewFailed = ref(false)

watch(open, (isOpen) => {
  if (isOpen) draft.value = customName.value || ''
  else stopAllAudio()
})
watch(body, () => (previewFailed.value = false))

function saveName() {
  rename(draft.value.trim())
}

async function listen() {
  if (!cv.value) return
  stopAllAudio()
  try {
    await playAudio(cv.value.word, String(cv.value.id_style_default))
  } catch (error) {
    console.warn('[CompanionSheet] No se pudo reproducir la voz:', error)
  }
}

function changeVoice() {
  open.value = false
  router.push({ path: '/', query: { [CHANGE_COMPANION_QUERY]: '1' } })
}

function changeBody() {
  open.value = false
  showBody.value = true
}

const card = 'panel flex items-center gap-3 p-3'
const action =
  'flex min-h-11 items-center gap-2 rounded-xl border-2 border-border px-3 text-sm font-bold outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring'
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent
      side="bottom"
      class="mx-auto max-h-[90dvh] max-w-md gap-0 overflow-y-auto rounded-t-[1.75rem] border-0 bg-background p-0 [&>button.absolute]:hidden"
    >
      <div class="flex items-center gap-2 px-4 pt-4 pb-2">
        <SheetTitle class="flex flex-1 items-baseline gap-2 text-lg font-extrabold">
          <span lang="ja">プロフィール</span>
          <span class="text-sm font-bold text-muted-foreground">{{ t('menu.profile.title') }}</span>
        </SheetTitle>
        <SheetDescription class="sr-only">{{ t('menu.profile.desc') }}</SheetDescription>
        <SheetClose
          class="grid size-11 place-items-center rounded-full outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          :aria-label="t('common.close')"
        >
          <X class="size-5" :stroke-width="2.5" />
        </SheetClose>
      </div>

      <div class="flex flex-col gap-3 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <p class="px-1 text-[0.8125rem] leading-snug text-muted-foreground text-pretty">{{ t('menu.profile.desc') }}</p>

        <!-- Cuerpo: el modelo y su nombre -->
        <section :class="[card, 'flex-col items-stretch']" aria-labelledby="profile-body">
          <div class="flex items-center gap-3">
            <span class="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary/10">
              <img
                v-if="body.preview && !previewFailed"
                :src="body.preview"
                alt=""
                class="size-full object-cover object-top"
                @error="previewFailed = true"
              />
              <UserRound v-else class="size-9 text-primary" :stroke-width="2" />
            </span>
            <div class="min-w-0 flex-1">
              <h3 id="profile-body" class="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <Shirt class="size-3.5" :stroke-width="2.5" aria-hidden="true" /> {{ t('menu.profile.body') }}
              </h3>
              <p lang="ja" class="truncate text-xl leading-tight font-extrabold">{{ name }}</p>
              <p v-if="body.name !== name" class="truncate text-xs text-muted-foreground">{{ body.name }}</p>
            </div>
          </div>
          <label class="flex flex-col gap-1">
            <span class="px-1 text-xs font-bold">{{ t('menu.profile.name') }}</span>
            <input
              v-model="draft"
              type="text"
              maxlength="24"
              :placeholder="body.nickname || body.name"
              class="min-h-11 rounded-xl border-2 border-border bg-background px-3 text-base font-bold outline-none focus-visible:border-primary"
              @change="saveName"
              @keydown.enter.prevent="saveName(); $event.target.blur()"
            />
          </label>
          <button type="button" :class="action" @click="changeBody">
            <Shirt class="size-4 shrink-0" :stroke-width="2.5" /> {{ t('menu.profile.changeBody') }}
          </button>
        </section>

        <!-- Voz (CV): personaje de VOICEVOX con su retrato y personalidad -->
        <section :class="[card, 'flex-col items-stretch']" aria-labelledby="profile-cv">
          <div class="flex items-center gap-3">
            <span class="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-black ring-2 ring-[var(--panel-rim)]">
              <!-- Retratos de línea blanca sobre negro, como en la portada -->
              <img v-if="cv?.image" :src="cv.image" alt="" class="size-full object-contain p-1" />
              <Mic v-else class="size-8 text-primary" />
            </span>
            <div class="min-w-0 flex-1">
              <h3 id="profile-cv" class="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <Mic class="size-3.5" :stroke-width="2.5" aria-hidden="true" /> {{ t('menu.profile.voice') }}
              </h3>
              <p class="flex items-baseline gap-1.5 truncate text-xl leading-tight font-extrabold">
                <span class="text-xs font-extrabold text-primary">CV</span>
                <span lang="ja" class="truncate">{{ cvName }}</span>
              </p>
              <p class="truncate text-xs text-muted-foreground">{{ cv?.description }}</p>
            </div>
            <button
              type="button"
              class="grid size-11 shrink-0 place-items-center rounded-full bg-primary/12 text-primary outline-none transition-colors hover:bg-primary/20 focus-visible:ring-2 focus-visible:ring-ring"
              :aria-label="t('menu.companion.listen', { name: cvName })"
              @click="listen"
            >
              <Volume2 class="size-5" :stroke-width="2.5" />
            </button>
          </div>
          <button type="button" :class="action" @click="changeVoice">
            <Mic class="size-4 shrink-0" :stroke-width="2.5" /> {{ t('menu.profile.changeVoice') }}
          </button>
        </section>
      </div>
    </SheetContent>
  </Sheet>

  <AvatarSettingsDialog v-model:open="showBody" />
</template>
