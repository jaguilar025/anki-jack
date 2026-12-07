// Fuentes servidas desde la app (sin CDN): funcionan sin conexión y dentro de Capacitor.
// Cada archivo trae subconjuntos con unicode-range: el navegador solo descarga lo que usa.
import '@fontsource/m-plus-rounded-1c/400.css'
import '@fontsource/m-plus-rounded-1c/500.css'
import '@fontsource/m-plus-rounded-1c/700.css'
import '@fontsource/m-plus-rounded-1c/800.css'
import '@fontsource/noto-serif/400.css'
import '@fontsource/noto-serif/600.css'
import '@fontsource/noto-serif-jp/400.css'
import '@fontsource/noto-serif-jp/600.css'
import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { i18n } from './i18n'
import { runMigrations } from './lib/migrations'

// Antes de crear las stores: adapta datos guardados con formatos o nombres antiguos
runMigrations()

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(i18n)

app.mount('#app')
