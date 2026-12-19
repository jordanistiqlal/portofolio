import { computed, getCurrentScope, isRef, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { ApiError } from '../services/api.js'

const defaultIsEmpty = (d) => d === null || d === undefined || (Array.isArray(d) && d.length === 0)

/**
 * Membungkus satu pemanggilan API menjadi state yang bisa dipakai per section.
 *
 * status: 'idle' | 'loading' | 'ready' | 'error'
 *  - 'loading' hanya saat belum ada data. Saat memuat ulang (ganti bahasa) data lama tetap tampil
 *    dan `refreshing` bernilai true, sehingga halaman tidak berkedip jadi skeleton.
 *  - Satu section yang gagal tidak memengaruhi section lain: setiap section memegang resource sendiri.
 *
 * @param fetcher  ({ lang, signal }) => Promise<{ data, meta }>
 * @param options  { lang: Ref|string, watch: sumber tambahan pemicu muat ulang, immediate, isEmpty }
 */
export function useResource(fetcher, { lang, watch: extra = [], immediate = true, isEmpty = defaultIsEmpty } = {}) {
  const status = ref('idle')
  const data = shallowRef(null)
  const meta = shallowRef(null)
  const error = shallowRef(null)
  const refreshing = ref(false)

  let controller = null
  let seq = 0

  async function load() {
    controller?.abort()
    controller = new AbortController()
    const mine = ++seq
    const hasData = data.value !== null && status.value !== 'error'
    refreshing.value = hasData
    if (!hasData) status.value = 'loading'
    error.value = null

    try {
      const res = await fetcher({ lang: isRef(lang) ? lang.value : lang, signal: controller.signal })
      if (mine !== seq) return // jawaban basi (sudah ada permintaan yang lebih baru)
      data.value = res.data
      meta.value = res.meta
      status.value = 'ready'
    } catch (e) {
      if (mine !== seq) return
      if (e instanceof ApiError && e.kind === 'aborted') return
      error.value = e instanceof ApiError ? e : new ApiError('network', { cause: e })
      status.value = 'error'
    } finally {
      if (mine === seq) refreshing.value = false
    }
  }

  const sources = [...(isRef(lang) ? [lang] : []), ...[].concat(extra)]
  if (sources.length) watch(sources, () => load())
  if (getCurrentScope()) onScopeDispose(() => { seq++; controller?.abort() })
  if (immediate) load()

  return {
    status,
    data,
    meta,
    error,
    refreshing,
    isLoading: computed(() => status.value === 'loading' || status.value === 'idle'),
    isError: computed(() => status.value === 'error'),
    isEmpty: computed(() => status.value === 'ready' && isEmpty(data.value)),
    reload: load,
  }
}
