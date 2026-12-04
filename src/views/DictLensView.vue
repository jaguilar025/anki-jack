<script setup>
// Lens · Identificar kanji: foto de un solo kanji → su ficha (kanji de N5, /api/process-kanji).
// Flujo de la cámara (nunca una pantalla negra):
//  - si llega una foto desde la sección Lens (cámara o galería) se procesa directamente
//  - si el permiso ya está concedido se abre el visor; si no, primero se explica para qué se usa
//  - si se deniega o falla: mensaje con el problema y la solución, y galería como alternativa
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Camera, Images, Loader2, RotateCcw, ScanText } from '@lucide/vue'
import AppHeader from '@/components/shell/AppHeader.vue'
import CompanionBubble from '@/components/shell/CompanionBubble.vue'
import KanjiInfo from '@/components/KanjiInfo.vue'
import LensToolVisual from '@/components/lens/LensToolVisual.vue'
import { prepareImage } from '@/lib/prepareImage'
import { useLensStore } from '@/stores/lens'
import { useCompanion } from '@/composables/useCompanion'

const { t } = useI18n()
const lens = useLensStore()

const companionName = useCompanion().name

/** checking | priming | starting | live | error */
const camera = ref('checking')
/** Clave i18n del problema con la cámara (kanji.lens.errors.*) */
const cameraError = ref('')
let stream = null

const capturedImage = ref(null)
const isProcessing = ref(false)
/** Datos del kanji: { code, kanji, onyomi, kunyomi, meaning, url, gif, strokes, vocabulary: [{ jp, pron, en }] } */
const kanjiResult = ref(null)
/** Clave i18n del error al identificar (kanji.lens.errors.*) */
const error = ref('')

const videoRef = useTemplateRef('videoRef')
const canvasRef = useTemplateRef('canvasRef')
const galleryInput = useTemplateRef('galleryInput')

// Sin cámara posible no tiene sentido "Intentar de nuevo"
const canRetryCamera = computed(() => !['unsupported', 'notFound'].includes(cameraError.value))

function stopStream() {
  stream?.getTracks().forEach((track) => track.stop())
  stream = null
}

function failCamera(key) {
  stopStream()
  cameraError.value = key
  camera.value = 'error'
}

/** Estado del permiso: 'granted' | 'denied' | 'prompt' | null (el navegador no lo informa) */
async function permissionState() {
  try {
    return (await navigator.permissions.query({ name: 'camera' })).state
  } catch {
    return null
  }
}

/** Traduce el error de getUserMedia a un problema concreto con su solución */
function cameraErrorKey(err) {
  switch (err?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'denied'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'notFound'
    case 'NotReadableError':
    case 'AbortError':
      return 'busy'
    default:
      return 'cameraAccess'
  }
}

async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) return failCamera('unsupported')
  camera.value = 'starting'
  cameraError.value = ''
  try {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
    })
    stopStream()
    stream = mediaStream
    await nextTick()
    if (!videoRef.value) return
    videoRef.value.srcObject = stream
    await videoRef.value.play()
  } catch (err) {
    console.error('Error al abrir la cámara:', err)
    failCamera(cameraErrorKey(err))
  }
}

async function init() {
  const file = lens.take()
  if (file) return processFile(file)
  if (!navigator.mediaDevices?.getUserMedia) return failCamera('unsupported')
  const state = await permissionState()
  if (state === 'granted') startCamera()
  else if (state === 'denied') failCamera('denied')
  else camera.value = 'priming'
}

onMounted(init)
onUnmounted(stopStream)

async function processImage(imageData) {
  isProcessing.value = true
  error.value = ''
  try {
    const response = await fetch('/api/process-kanji', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageData }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      // 404: o no hay kanji en la foto, o no es de N5 (server/routes/process-kanji.js)
      error.value =
        response.status === 404 ? (/database/i.test(result.error ?? '') ? 'notN5' : 'noKanji') : 'process'
      return
    }
    kanjiResult.value = result.kanji
  } catch (err) {
    console.error('Error al identificar el kanji:', err)
    error.value = 'process'
  } finally {
    isProcessing.value = false
  }
}

function capturePhoto() {
  const video = videoRef.value
  const canvas = canvasRef.value
  // El botón solo se activa con la cámara en marcha; por si acaso, sin imagen no se hace nada
  if (!video || !canvas || !video.videoWidth) return
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
  const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8)
  capturedImage.value = imageDataUrl
  stopStream()
  camera.value = 'checking'
  processImage(imageDataUrl)
}

/** Foto de la galería (o de la sección Lens): se reduce y se procesa igual que una captura */
async function processFile(file) {
  stopStream()
  camera.value = 'checking'
  try {
    const { dataUrl } = await prepareImage(file, { maxSide: 1280, quality: 0.85 })
    capturedImage.value = dataUrl
    processImage(dataUrl)
  } catch (err) {
    console.error('Error al leer la foto:', err)
    capturedImage.value = null
    error.value = 'photo'
  }
}

function onGallery(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (file) processFile(file)
}

/** Otra foto: vuelve al visor (o a la explicación, si aún no hay permiso) */
function reset() {
  capturedImage.value = null
  kanjiResult.value = null
  error.value = ''
  stopStream()
  camera.value = 'checking'
  init()
}

const secondaryButton =
  'inline-flex min-h-[3.25rem] flex-1 items-center justify-center gap-2 rounded-full bg-white/85 px-4 text-sm font-extrabold text-foreground ring-1 ring-border transition-colors outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-ring active:translate-y-px dark:bg-white/10 dark:hover:bg-white/15'
</script>

<template>
  <KanjiInfo v-if="kanjiResult" :kanji-result="kanjiResult" @new-search="reset" />

  <div v-else class="bg-sky-world min-h-dvh pb-[max(2rem,env(safe-area-inset-bottom))]">
    <AppHeader :title="t('lens.tools.kanji.title')" :subtitle="t('lens.tools.kanji.task')" back="/lens" />

    <main class="mx-auto flex max-w-md flex-col gap-3 px-3">
      <!-- Foto tomada: identificando o con error -->
      <template v-if="capturedImage || error">
        <div v-if="capturedImage" class="panel relative p-1.5">
          <img :src="capturedImage" :alt="t('kanji.lens.capturedAlt')" class="block max-h-[55dvh] w-full rounded-2xl object-contain" />
          <div v-if="isProcessing" class="absolute inset-0 grid place-items-center">
            <p class="panel flex items-center gap-2 px-4 py-2.5 text-sm font-bold" role="status">
              <Loader2 class="size-4 animate-spin text-primary" /> {{ t('kanji.lens.processing') }}
            </p>
          </div>
        </div>

        <template v-if="error">
          <div role="alert">
            <CompanionBubble ja="うーん、わからなかった…" :sub="t(`kanji.lens.errors.${error}`)" :name="companionName" tail="none" class="mt-2" />
          </div>
          <div class="flex gap-2">
            <button type="button" class="ribbon ribbon-sky flex-[1.5] px-4" @click="reset">
              <RotateCcw class="size-5" :stroke-width="2.25" /> {{ t('common.retry') }}
            </button>
            <button type="button" :class="secondaryButton" @click="galleryInput?.click()">
              <Images class="size-5" /> {{ t('lens.gallery') }}
            </button>
          </div>
          <RouterLink v-if="error === 'notN5'" to="/lens/words" :class="secondaryButton">
            <ScanText class="size-5" /> {{ t('kanji.lens.tryWords') }}
          </RouterLink>
        </template>
      </template>

      <!-- Comprobando el permiso -->
      <p v-else-if="camera === 'checking'" class="panel flex items-center justify-center gap-2 px-4 py-6 text-sm font-bold" role="status">
        <Loader2 class="size-5 animate-spin text-primary" /> {{ t('kanji.lens.starting') }}
      </p>

      <!-- Antes de pedir la cámara: para qué se usa -->
      <template v-else-if="camera === 'priming'">
        <div class="panel p-3">
          <LensToolVisual tool="kanji" large />
        </div>
        <CompanionBubble ja="カメラを使[つか]ってもいい？" :sub="t('kanji.lens.primingSub')" :name="companionName" tail="none" class="mt-2" />
        <button type="button" class="ribbon ribbon-sky w-full" @click="startCamera">
          <Camera class="size-5" :stroke-width="2.25" /> {{ t('kanji.lens.allow') }}
        </button>
        <button type="button" :class="secondaryButton" @click="galleryInput?.click()">
          <Images class="size-5" /> {{ t('kanji.lens.useGallery') }}
        </button>
        <p class="px-1 text-center text-xs font-bold">{{ t('lens.tools.kanji.note') }}</p>
      </template>

      <!-- La cámara no está disponible: problema + solución + alternativas -->
      <template v-else-if="camera === 'error'">
        <div role="alert">
          <CompanionBubble ja="カメラが使[つか]えないみたい…" :sub="t(`kanji.lens.errors.${cameraError}`)" :name="companionName" tail="none" class="mt-2" />
        </div>
        <button v-if="canRetryCamera" type="button" class="ribbon ribbon-sky w-full" @click="startCamera">
          <RotateCcw class="size-5" :stroke-width="2.25" /> {{ t('common.retry') }}
        </button>
        <button
          type="button"
          :class="canRetryCamera ? secondaryButton : 'ribbon ribbon-sky w-full'"
          @click="galleryInput?.click()"
        >
          <Images class="size-5" /> {{ t('kanji.lens.useGallery') }}
        </button>
        <RouterLink to="/lens" :class="secondaryButton">{{ t('kanji.lens.backToLens') }}</RouterLink>
      </template>

      <!-- Visor -->
      <template v-else>
        <div class="panel p-1.5">
          <div class="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#0b1430]">
            <video
              ref="videoRef"
              autoplay
              playsinline
              muted
              class="size-full object-cover"
              @playing="camera = 'live'"
            />
            <!-- Recuadro para encajar el kanji -->
            <div class="pointer-events-none absolute inset-0 grid place-items-center">
              <span class="relative size-40 rounded-2xl border-[3px] border-white/85 shadow-[0_0_0_100vmax_rgb(11_20_48/0.35)]">
                <span class="absolute top-1/2 left-1/2 h-0.5 w-8 -translate-1/2 bg-white/80" />
                <span class="absolute top-1/2 left-1/2 h-8 w-0.5 -translate-1/2 bg-white/80" />
              </span>
            </div>
            <p
              v-if="camera === 'starting'"
              class="absolute inset-x-0 top-1/2 mx-auto flex w-fit -translate-y-1/2 items-center gap-2 rounded-full bg-[var(--panel)] px-4 py-2 text-sm font-bold"
              role="status"
            >
              <Loader2 class="size-4 animate-spin text-primary" /> {{ t('kanji.lens.starting') }}
            </p>
            <p v-else class="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-[#0b1430]/70 px-3 py-1 text-xs font-bold text-white">
              {{ t('kanji.lens.frameHint') }}
            </p>
          </div>
        </div>
        <div class="flex gap-2">
          <button type="button" class="ribbon ribbon-sky flex-[1.5] px-4" :disabled="camera !== 'live'" @click="capturePhoto">
            <Camera class="size-5" :stroke-width="2.25" /> {{ t('kanji.lens.shutter') }}
          </button>
          <button type="button" :class="secondaryButton" @click="galleryInput?.click()">
            <Images class="size-5" /> {{ t('lens.gallery') }}
          </button>
        </div>
      </template>
    </main>

    <input ref="galleryInput" type="file" accept="image/*" class="hidden" @change="onGallery" />
    <canvas ref="canvasRef" class="hidden" />
  </div>
</template>
