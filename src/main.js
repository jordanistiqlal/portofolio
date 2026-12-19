import { createApp } from 'vue'
import App from './App.vue'
import { i18n, setLocale } from '@/i18n'
import { langFromPath } from '@/i18n/paths'
import { createAppRouter } from '@/router'
import '@/style.js'

const app = createApp(App)
app.config.globalProperties.$api = import.meta.env.VITE_API_URL

const router = createAppRouter()
app.use(i18n)
app.use(router)

// Mount setelah navigasi awal selesai (termasuk pengalihan bahasa) agar label tidak berkedip EN -> ID.
setLocale(langFromPath(location.pathname))
router.isReady().then(() => app.mount('#app'))

// Pratinjau komponen: hanya di dev (`/#ui-kit`). Cabang ini dibuang saat build produksi.
if (import.meta.env.DEV && location.hash === '#ui-kit') {
  import('@/dev/UiKit.vue').then(({ default: UiKit }) => {
    router.isReady().then(() => {
      app.unmount()
      createApp(UiKit).mount('#app')
    })
  })
}
