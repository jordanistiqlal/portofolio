// Logika murni untuk section Journey (dipisah agar bisa diuji tanpa komponen).
export const TYPE_ORDER = ['work', 'education', 'others']

const list = (v) => (Array.isArray(v) ? v : [])

// Jenis yang benar-benar ada di data, urutan tetap. Tab jenis tanpa entri tidak ditampilkan.
export function availableTypes(entries) {
  const present = new Set(list(entries).map((e) => e.type))
  return TYPE_ORDER.filter((t) => present.has(t))
}

export function filterEntries(entries, type) {
  return type === 'all' ? list(entries) : list(entries).filter((e) => e.type === type)
}

// Posisi untuk stepper, urut kronologis (API mengirim terbaru dulu). Posisi tanpa judul dan tanggal dibuang.
export function stepperPositions(entry) {
  return list(entry?.positions)
    .filter((p) => p && (p.title || p.start_date))
    .sort((a, b) => (a.start_date || '').localeCompare(b.start_date || ''))
}

// Pendidikan menampilkan jurusan di baris keterangan, jadi stepper hanya bila ada >1 posisi.
export function showStepper(entry) {
  const n = stepperPositions(entry).length
  return entry?.type === 'education' ? n >= 2 : n >= 1
}

export function hasDetails(entry) {
  return Boolean(entry?.summary) || list(entry?.highlights).length > 0 || list(entry?.related_projects).length > 0
}

// "Degree/jurusan · lokasi" — bagian yang kosong dilewati.
export function subline(entry) {
  return [entry?.type === 'education' ? entry.degree_or_major : null, entry?.location].filter(Boolean).join(' · ')
}

// Timeline kronologis: yang masih berjalan paling atas, lalu berdasarkan tanggal selesai/mulai terbaru.
// (API mengurutkan per sort_order dulu; di timeline urutan waktu yang dipakai.)
export function sortTimeline(entries) {
  const key = (e) => [e?.end_date ? e.end_date : '9999-12-31', e?.start_date || '']
  return [...list(entries)].sort((a, b) => {
    const [ae, as] = key(a)
    const [be, bs] = key(b)
    return be.localeCompare(ae) || bs.localeCompare(as)
  })
}

// Filter checkbox: `selected` = daftar jenis yang dicentang.
export function filterByTypes(entries, selected) {
  const on = new Set(list(selected))
  return list(entries).filter((e) => on.has(e.type))
}

// ---- Kategori (filter checkbox). Berasal dari data API (`entry.category`), bisa ditambah dari admin.
export const FALLBACK_CATEGORY = { slug: 'others', label: '', color: null, sort_order: 9999 }

// Tidak tercentang di awal: `default_on === false` dari admin. API lama belum mengirim field itu, jadi 'others' tetap dianggap nonaktif.
export const isDefaultOff = (c) => c?.default_on === false || (c?.default_on === undefined && c?.slug === 'others')

export const categoryOf = (entry) => entry?.category || FALLBACK_CATEGORY

// Kategori yang benar-benar dipakai entri, urut sort_order. `fallbackLabel` mengisi label kategori cadangan.
export function categoriesOf(entries, fallbackLabel = '') {
  const map = new Map()
  for (const e of list(entries)) {
    const c = categoryOf(e)
    if (!map.has(c.slug)) map.set(c.slug, { ...c, label: c.label || (c.slug === 'others' ? fallbackLabel : c.slug) })
  }
  return [...map.values()].sort((a, b) => (a.sort_order ?? 9999) - (b.sort_order ?? 9999) || a.slug.localeCompare(b.slug))
}

// Pisahkan kategori jadi checkbox utama (tercentang di awal) dan `extra` (tidak tercentang di awal, jadi sub "Lainnya").
// `grouped` = ada kategori selain 'others' di `extra`; bila tidak, 'others' cukup jadi satu checkbox biasa.
// Bila semua kategori nonaktif di awal, semuanya jadi checkbox utama: jangan sembunyikan seluruh section.
export function groupCategories(categories) {
  const all = list(categories)
  const extra = all.filter(isDefaultOff)
  if (extra.length === all.length) return { main: all, extra: [], grouped: false, defaults: all.map((c) => c.slug) }
  const main = all.filter((c) => !isDefaultOff(c))
  const grouped = extra.some((c) => c.slug !== 'others')
  return { main: grouped ? main : [...main, ...extra], extra: grouped ? extra : [], grouped, defaults: main.map((c) => c.slug) }
}

export function filterByCategories(entries, selected) {
  const on = new Set(list(selected))
  return list(entries).filter((e) => on.has(categoryOf(e).slug))
}
