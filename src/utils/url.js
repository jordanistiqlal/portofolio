// Tautan dari API diperlakukan sebagai data tak tepercaya: hanya http(s) yang boleh jadi href.
export function safeHttpUrl(value) {
  if (typeof value !== 'string') return null
  const v = value.trim()
  if (!v) return null
  try {
    const u = new URL(v)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
  } catch {
    return null
  }
}

// Alamat email sederhana; hasilnya aman dipakai di `mailto:` (tanpa spasi/koma/kontrol).
export function mailtoHref(email) {
  if (typeof email !== 'string') return null
  const v = email.trim()
  return /^[^\s@,;<>()"']+@[^\s@,;<>()"']+\.[^\s@,;<>()"']+$/.test(v) ? `mailto:${v}` : null
}
