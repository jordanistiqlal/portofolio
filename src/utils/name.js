// Nama pendek untuk wordmark: dua kata pertama dari nama lengkap ("Jordan Istiqlal Qalbi Adiba" -> "Jordan Istiqlal").
export function brandName(fullName) {
  if (typeof fullName !== 'string') return ''
  return fullName.trim().split(/\s+/).filter(Boolean).slice(0, 2).join(' ')
}
