// Navigasi halaman utama. `id` = id elemen section di halaman.
// `enabled: false` = tautan disembunyikan sampai section-nya ada (tidak boleh ada tautan mati).
export const NAV = [
  { key: 'about', id: 'about', label: 'nav.about', enabled: true },
  { key: 'journey', id: 'journey', label: 'nav.journey', enabled: true },
  { key: 'skills', id: 'skills', label: 'nav.skills', enabled: true },
  { key: 'projects', id: 'projects', label: 'nav.projects', enabled: true },
  { key: 'certifications', id: 'certifications', label: 'nav.certifications', enabled: true },
  { key: 'contact', id: 'contact', label: 'nav.contact', enabled: false }, // aktif di Bagian 9
]

export const sectionId = (key) => NAV.find((n) => n.key === key)?.id

// Halaman case study (/projects/:slug) aktif; kartu dan Journey menautkan ke sana.
export const CASE_STUDY_ENABLED = true
