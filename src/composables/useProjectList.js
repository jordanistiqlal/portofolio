import { computed, getCurrentScope, onScopeDispose, ref, shallowRef, unref, watch } from 'vue'
import { api, ApiError } from '@/services'
import { PER_PAGE, apiParams, appendUnique, filterKey, hasMore } from '@/utils/projects'

// Daftar proyek dengan "load more": halaman diakumulasi. Berganti filter/bahasa => muat ulang dari awal
// (daftar lama tetap tampil selagi memuat). `state` = ref keadaan filter (lihat utils/projects.js).
export function useProjectList(state, lang) {
  const items = shallowRef([])
  const total = ref(0)
  const categoryCounts = ref(null) // { website: 8, ... } dari meta.category_counts; null bila API tidak menyediakan
  const status = ref('idle') // idle | loading | ready | error
  const refreshing = ref(false)
  const loadingMore = ref(false)
  const moreError = ref(false)

  let controller = null
  let seq = 0

  async function load() {
    controller?.abort()
    controller = new AbortController()
    const mine = ++seq
    const s = unref(state)
    const had = status.value === 'ready'
    refreshing.value = had
    if (!had) status.value = 'loading'
    moreError.value = false
    loadingMore.value = false
    try {
      // Tautan dengan ?page=N memuat halaman 1..N sekaligus (paralel) agar keadaannya sama dengan yang dibagikan.
      const pages = await Promise.all(
        Array.from({ length: s.page }, (_, i) => api.getProjects(apiParams(s, i + 1), { lang: unref(lang), signal: controller.signal })),
      )
      if (mine !== seq) return
      items.value = pages.reduce((acc, r) => appendUnique(acc, Array.isArray(r.data) ? r.data : []), [])
      total.value = Number(pages[0]?.meta?.total) || items.value.length
      const cc = pages[0]?.meta?.category_counts
      categoryCounts.value = cc && typeof cc === 'object' ? cc : null
      status.value = 'ready'
    } catch (e) {
      if (mine !== seq) return
      if (e instanceof ApiError && e.kind === 'aborted') return
      status.value = 'error'
    } finally {
      if (mine === seq) refreshing.value = false
    }
  }

  // Mengembalikan nomor halaman yang baru dimuat (untuk ditulis ke URL), atau null bila gagal/tidak ada.
  async function loadMore() {
    if (loadingMore.value || status.value !== 'ready' || !hasMore(items.value.length, total.value)) return null
    const mine = seq
    const page = Math.ceil(items.value.length / PER_PAGE) + 1
    loadingMore.value = true
    moreError.value = false
    try {
      const res = await api.getProjects(apiParams(unref(state), page), { lang: unref(lang), signal: controller?.signal })
      if (mine !== seq) return null
      items.value = appendUnique(items.value, Array.isArray(res.data) ? res.data : [])
      if (Number.isFinite(Number(res.meta?.total))) total.value = Number(res.meta.total)
      return page
    } catch (e) {
      if (mine !== seq || (e instanceof ApiError && e.kind === 'aborted')) return null
      moreError.value = true
      return null
    } finally {
      if (mine === seq) loadingMore.value = false
    }
  }

  // Hanya perubahan filter/bahasa yang memuat ulang; perubahan `page` (hasil load more) tidak.
  watch([() => filterKey(unref(state)), () => unref(lang)], () => load())
  if (getCurrentScope()) onScopeDispose(() => { seq++; controller?.abort() })
  load()

  return {
    items, total, categoryCounts, status, refreshing, loadingMore, moreError, reload: load, loadMore,
    canLoadMore: computed(() => status.value === 'ready' && hasMore(items.value.length, total.value)),
  }
}
