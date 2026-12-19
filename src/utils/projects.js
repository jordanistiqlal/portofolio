// Logika murni section Projects: keadaan filter <-> query URL, paginasi "load more", ringkasan kartu.
export const PER_PAGE = 9
export const MAX_PAGES = 5 // batas halaman yang dimuat sekaligus dari URL (5 x 9 = 45 <= batas server 50)
export const CATEGORIES = ['website', 'android', 'ai', 'research', 'decision_system', 'data_analyst']
export const SORTS = ['newest', 'oldest', 'title']
export const DEFAULT_SORT = 'newest'

export const SLUG = /^[a-z0-9][a-z0-9._-]{0,63}$/i
const first = (v) => (Array.isArray(v) ? v[0] : v)

// Query URL -> keadaan filter yang aman. Nilai tak dikenal diabaikan (URL buatan orang tidak boleh merusak halaman).
export function parseProjectQuery(query = {}) {
  const category = String(first(query.category) ?? '')
  const tech = String(first(query.tech) ?? '')
  const q = String(first(query.q) ?? '').trim().slice(0, 80)
  const sort = String(first(query.sort) ?? '')
  const page = Number.parseInt(String(first(query.page) ?? ''), 10)
  return {
    category: CATEGORIES.includes(category) ? category : '',
    tech: SLUG.test(tech) ? tech : '',
    q,
    sort: SORTS.includes(sort) ? sort : DEFAULT_SORT,
    page: Number.isInteger(page) && page > 1 ? Math.min(page, MAX_PAGES) : 1,
  }
}

// Keadaan filter -> query URL ringkas: nilai bawaan tidak ditulis. Kunci lain di URL dipertahankan.
export function toRouteQuery(state, base = {}) {
  const out = { ...base }
  for (const k of ['category', 'tech', 'q', 'sort', 'page']) delete out[k]
  if (state.category) out.category = state.category
  if (state.tech) out.tech = state.tech
  if (state.q) out.q = state.q
  if (state.sort && state.sort !== DEFAULT_SORT) out.sort = state.sort
  if (state.page > 1) out.page = String(state.page)
  return out
}

// Mengubah satu bagian filter selalu mengembalikan ke halaman 1.
export const withFilter = (state, patch) => ({ ...state, ...patch, page: 1 })

export const hasActiveFilter = (state) => Boolean(state.category || state.tech || state.q)

// Kunci filter tanpa page: berubah => daftar dimuat ulang dari awal.
export const filterKey = (s) => JSON.stringify([s.category, s.tech, s.q, s.sort])

// Parameter untuk api.getProjects.
export function apiParams(state, page) {
  return {
    category: state.category || undefined,
    tech: state.tech || undefined,
    q: state.q || undefined,
    sort: state.sort,
    page,
    perPage: PER_PAGE,
  }
}

// Gabungkan halaman baru ke daftar lama tanpa duplikat (slug unik).
export function appendUnique(list, more) {
  const seen = new Set(list.map((p) => p.slug))
  return [...list, ...more.filter((p) => p && p.slug && !seen.has(p.slug))]
}

export const hasMore = (loaded, total) => Number.isFinite(total) && loaded < total

// Tampilkan n chip teknologi, sisanya "+N".
export function splitTech(technologies, n) {
  const list = Array.isArray(technologies) ? technologies.filter((t) => t?.name) : []
  return { shown: list.slice(0, n), rest: Math.max(0, list.length - n) }
}

const yearOf = (v) => {
  const m = /^(\d{4})/.exec(String(v ?? ''))
  return m ? Number(m[1]) : null
}
// { start, end } -> { start: 2023, end: 2025|null, sameYear } (kosong bila start tak valid)
export function projectYears(period) {
  const start = yearOf(period?.start)
  if (start === null) return null
  const end = yearOf(period?.end)
  return { start, end, single: end === null ? false : end === start }
}

// Opsi pilihan teknologi dari data skills (daftar kelompok yang sudah dinormalkan): unik, urut abjad, tanpa 0 proyek.
export function techOptions(groups) {
  const map = new Map()
  for (const g of groups || []) for (const t of g.technologies) if ((t.count === null || t.count > 0) && !map.has(t.slug)) map.set(t.slug, t.name)
  return [...map].map(([slug, name]) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name))
}
