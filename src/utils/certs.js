// Logika murni Languages & Certifications.
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|svg)$/i
const PDF_EXT = /\.pdf$/i

// Jenis berkas untuk modal preview. Ditentukan dari path URL (query URL bertanda tangan diabaikan).
// 'other' = tidak bisa disematkan (mis. halaman Google Drive): modal menampilkan tautan buka berkas.
export function fileKind(url) {
  let path = ''
  try { path = new URL(url).pathname } catch { return 'other' }
  if (PDF_EXT.test(path)) return 'pdf'
  if (IMAGE_EXT.test(path)) return 'image'
  return 'other'
}

const num = (v) => (v === null || v === undefined || v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : null)
const trim = (n) => String(Math.round(n * 100) / 100)

// Skor tampil hanya bila skor dan skala valid (> 0). Persen dari API dipakai bila ada, jika tidak dihitung.
export function scoreInfo(cert) {
  const score = num(cert?.score)
  const max = num(cert?.score_max)
  if (score === null || max === null || max <= 0 || score < 0) return null
  const raw = num(cert?.score_percent)
  const percent = Math.max(0, Math.min(100, raw !== null ? raw : (score / max) * 100))
  return { score, max, text: `${trim(score)} / ${trim(max)}`, percent: Math.round(percent) }
}

export const isExpired = (cert, now = new Date()) => {
  const d = cert?.expires_at ? new Date(cert.expires_at) : null
  return Boolean(d && !Number.isNaN(d.getTime()) && d < now)
}

// Bahasa: nilai 1..5 untuk bar; di luar rentang -> tidak ditampilkan.
export function languageScore(lang) {
  const n = num(lang?.score_1_5)
  return n === null || n < 0 || n > 5 ? null : Math.round(n)
}
