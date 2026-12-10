import { createRouter, createWebHistory } from 'vue-router'
import { CHANGE_COMPANION_QUERY, hasChosenCompanion } from '@/composables/useOnboarding'

// Equivalencias con anki-jack/app/*/page.tsx
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: () => import('@/views/LandingView.vue'),
      // Quien ya eligió compañera entra directo a ホーム (salvo "Cambiar compañera": /?change=1)
      beforeEnter: (to) => (hasChosenCompanion() && !(CHANGE_COMPANION_QUERY in to.query) ? '/main' : true),
    },
    { path: '/main', name: 'main', component: () => import('@/views/MainView.vue'), meta: { nav: true, area: 'home' } },
    // 単語: hub con dos opciones, vocabulario (listas) y ejercicios de gramática
    { path: '/words', name: 'words', component: () => import('@/views/WordsHubView.vue'), meta: { nav: true, area: 'words' } },
    { path: '/words/vocab', name: 'words-vocab', component: () => import('@/views/WordsView.vue'), meta: { nav: true, area: 'words' } },
    { path: '/words/exercises', name: 'words-exercises', component: () => import('@/views/ExercisesView.vue'), meta: { nav: true, area: 'words' } },
    {
      path: '/words/exercises/study',
      name: 'exercise-study',
      component: () => import('@/views/ExerciseStudyView.vue'),
      meta: { area: 'words' },
    },
    { path: '/kanji', name: 'kanji', component: () => import('@/views/KanjiHubView.vue'), meta: { nav: true, area: 'kanji' } },
    { path: '/study', name: 'study', component: () => import('@/views/StudyView.vue') },
    // Duelo multijugador: por ahora solo la pantalla de "Próximamente"
    { path: '/battle', name: 'battle', component: () => import('@/views/BattleView.vue'), meta: { area: 'words' } },
    // La sección de conversación ahora es el chat con avatar 3D
    { path: '/talk', name: 'talk', component: () => import('@/views/TalkHubView.vue'), meta: { nav: true, area: 'talk' } },
    { path: '/interpret', name: 'interpret', component: () => import('@/views/InterpretView.vue'), meta: { area: 'talk' } },
    { path: '/conversation', redirect: '/talk' },
    { path: '/avatar-chat', name: 'avatar-chat', component: () => import('@/views/AvatarChatView.vue'), meta: { area: 'talk' } },
    // Chat anterior (solo texto), se mantiene mientras se termina la migración
    { path: '/conversation/classic', name: 'conversation-classic', component: () => import('@/views/ConversationView.vue') },
    { path: '/dict-lens', name: 'dict-lens', component: () => import('@/views/DictLensView.vue') },
    { path: '/draw-kanji', name: 'draw-kanji', component: () => import('@/views/DrawKanjiView.vue') },
    { path: '/lens', name: 'lens', component: () => import('@/views/LensHubView.vue'), meta: { nav: true, area: 'lens' } },
    { path: '/lens/words', name: 'lens-words', component: () => import('@/views/WordsLensView.vue') },
    { path: '/lens/furigana', name: 'lens-furigana', component: () => import('@/views/FuriganaLensView.vue') },
    { path: '/gyosho', name: 'gyosho', component: () => import('@/views/GyoshoView.vue') },
    { path: '/draw-text', name: 'draw-text', component: () => import('@/views/DrawTextView.vue') },
    { path: '/table', name: 'table', component: () => import('@/views/TableView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
