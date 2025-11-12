
import { createApp } from 'vue'
import App from './App.vue'
import { createPinia } from 'pinia'
import router from './router' // si tu utilises Vue Router
import './style.css'
import '@/assets/main.css'

const app = createApp(App)

// Créer l'instance Pinia
const pinia = createPinia()
app.use(pinia)

// Si tu utilises Vue Router
app.use(router)

app.mount('#app')

