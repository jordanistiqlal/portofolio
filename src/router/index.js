import { createRouter, createWebHistory } from 'vue-router'
import { setLocale } from '@/i18n'
import { detectBrowserLang, getStoredLang, langFromPath, storeLang, withLang } from '@/i18n/paths'

const HomeView = () => import('@/views/HomeView.vue')
const NotFoundView = () => import('@/views/NotFoundView.vue')

const HEADER_OFFSET = 80

export const routes = [
  // `/en/...` = bentuk eksplisit bahasa Inggris -> kanonik tanpa prefix. Pilihan ikut disimpan
  // agar deteksi bahasa browser tidak menimpa pilihan eksplisit.
  {
    path: '/en/:rest(.*)*',
    redirect: (to) => {
      storeLang('en')
      const rest = [].concat(to.params.rest || []).filter(Boolean).join('/')
      return { path: '/' + rest, query: to.query, hash: to.hash }
    },
  },
  { path: '/:lang(id)?', name: 'home', component: HomeView },
  // Tautan lama /projects/:slug membuka modal detail di atas beranda.
  { path: '/:lang(id)?/projects/:slug', name: 'project', redirect: (to) => ({ path: withLang('/', to.params.lang || 'en'), query: { ...to.query, project: to.params.slug }, hash: '' }) },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]

// Probe lapisan API: hanya dev, dibuang saat build produksi. Harus sebelum catch-all.
if (import.meta.env.DEV) {
  routes.unshift({ path: '/:lang(id)?/__dev/api-probe', name: 'dev-api-probe', component: () => import('@/dev/ApiProbe.vue') })
}

export function createAppRouter() {
  const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, saved) {
      if (saved) return saved
      if (to.hash && to.hash.length > 1) {
        const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
        return { el: to.hash, top: HEADER_OFFSET, behavior: reduce ? 'auto' : 'smooth' }
      }
      if (to.path !== from.path) return { top: 0 }
      return false
    },
  })

  // Deteksi bahasa hanya sekali, di navigasi pertama, dan hanya di browser (bukan saat prerender).
  // Alasan: HTML prerender selalu berbahasa Inggris; pengalihan terjadi setelah halaman dimuat.
  let first = true
  router.beforeEach((to) => {
    if (!first || typeof window === 'undefined') return
    first = false
    if (to.name === 'not-found') return
    if (langFromPath(to.path) === 'id') return
    const preferred = getStoredLang() || detectBrowserLang()
    if (preferred === 'id') return { path: withLang(to.path, 'id'), query: to.query, hash: to.hash, replace: true }
  })

  router.afterEach((to) => setLocale(langFromPath(to.path)))
  return router
}
