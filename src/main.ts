import '@fontsource/titillium-web/400.css'
import '@fontsource/titillium-web/600.css'
import '@fontsource/titillium-web/700.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

import App from './App.vue'
import router from './router'
import { i18n } from './plugins/i18n'
import { vuetify } from './plugins/vuetify'

// Loaded after Vuetify's styles so our overrides win without !important.
import './assets/main.css'

const pinia = createPinia()
// Stores that opt in with `persist: true` are saved to localStorage.
pinia.use(piniaPluginPersistedstate)

const app = createApp(App)

app.use(pinia)
app.use(router)
app.use(i18n)
app.use(vuetify)

app.mount('#app')
