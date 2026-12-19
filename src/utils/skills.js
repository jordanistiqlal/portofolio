// Logika murni untuk section Skills (diuji tanpa komponen).
// Enum asli API: backend, frontend, mobile, ai_ml, devops, method.
const ICON_RULES = [
  [/^ai_ml$/i, 'brain-circuit'],
  [/^method$/i, 'cpu'],
  [/mobile|android|ios|flutter/i, 'smartphone'],
  [/front|web ?ui|ui\b|ux/i, 'layout-template'],
  [/back|server|api/i, 'server'],
  [/\bai\b|machine|learning|ml\b|data|deep|nlp/i, 'brain-circuit'],
  [/devops|infra|cloud|deploy|container/i, 'container'],
  [/database|db|sql/i, 'database'],
  [/method|algorithm|model|decision/i, 'cpu'],
]

// Nama kategori dari API -> nama ikon Lucide (daftar putih di UiIcon). Tidak dikenal -> 'layers'.
export function categoryIcon(name) {
  const n = String(name || '')
  for (const [re, icon] of ICON_RULES) if (re.test(n)) return icon
  return 'layers'
}

// Rapikan respons /technologies?group=category: buang teknologi tanpa nama/slug dan kategori tanpa isi.
export function normalizeGroups(data) {
  if (!Array.isArray(data)) return []
  return data
    .map((g) => ({
      category: String(g?.category ?? '').trim(),
      technologies: (Array.isArray(g?.technologies) ? g.technologies : [])
        .filter((t) => t && t.name && t.slug)
        .map((t) => ({ name: t.name, slug: t.slug, icon: t.icon || null, count: Number.isFinite(Number(t.project_count)) ? Number(t.project_count) : null })),
    }))
    .filter((g) => g.technologies.length > 0)
}

// Chip dengan 0 proyek tidak berguna sebagai filter. Jumlah tidak diketahui (null) tetap boleh diklik.
export const isFilterable = (tech) => tech.count === null || tech.count > 0

// Query berikutnya setelah chip diklik: klik chip aktif = hapus filter. Halaman daftar direset.
export function nextTechQuery(query, slug) {
  const q = { ...(query || {}) }
  delete q.page
  if (q.tech === slug) delete q.tech
  else q.tech = slug
  return q
}

export const activeTech = (query) => {
  const v = query?.tech
  return typeof v === 'string' && v ? v : ''
}

export function findTech(groups, slug) {
  for (const g of groups) {
    const hit = g.technologies.find((t) => t.slug === slug)
    if (hit) return hit
  }
  return null
}
