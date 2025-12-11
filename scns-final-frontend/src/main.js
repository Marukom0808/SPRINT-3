// main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './main.css'

// Set theme on app start
const theme = localStorage.getItem('theme') || 'light'
document.documentElement.classList.toggle('dark', theme === 'dark')

const app = createApp(App)
app.use(router)
app.mount('#app')