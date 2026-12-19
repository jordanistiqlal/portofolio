// Fungsi format murni (tanpa import app) agar bisa diuji di Node. `t` wajib diberikan.
// "Jun 2023" / "Jun 2023". Terima 'YYYY-MM-DD', 'YYYY-MM', atau Date; kosong -> ''.
export function formatMonthYear(value, lang) {
  if (!value) return ''
  const d = value instanceof Date ? value : new Date(/^\d{4}-\d{2}$/.test(value) ? value + '-01' : value)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d)
}

// Rentang periode. end kosong -> label "present" dari locale.
export function formatPeriod(start, end, lang, t) {
  const s = formatMonthYear(start, lang)
  if (!s) return ''
  const e = end ? formatMonthYear(end, lang) : t('journey.present')
  return `${s} – ${e}`
}

// 15 -> "1 yr 3 mos" / "1 thn 3 bln". Pembulatan sudah dilakukan server (`duration_months`).
export function formatDuration(months, t) {
  if (months === null || months === undefined || months === '') return ''
  const m = Math.floor(Number(months))
  if (!Number.isFinite(m) || m < 0) return ''
  if (m === 0) return t('duration.lessThanMonth')
  const y = Math.floor(m / 12)
  const r = m % 12
  const parts = []
  if (y > 0) parts.push(t('duration.year', y))
  if (r > 0) parts.push(t('duration.month', r))
  return parts.join(' ')
}

// Tahun pengalaman untuk tile statistik: <1 -> satu desimal ("0.8"), >=1 -> bilangan bulat + "+" ("1+").
// Server mengirim pecahan satu desimal (mis. 1.4); membulatkan ke bawah menjaga klaim tetap benar.
export function formatYearsExperience(years, lang) {
  const y = Number(years)
  if (!Number.isFinite(y) || y <= 0) return ''
  if (y < 1) return new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.floor(y * 10) / 10)
  return new Intl.NumberFormat(lang).format(Math.floor(y)) + '+'
}

// Rentang tahun untuk pendidikan: "2023 – 2025", "2023" (tahun sama), "2023 – Present" (end kosong).
export function formatYearRange(start, end, t) {
  const year = (v) => {
    const d = v ? new Date(/^\d{4}-\d{2}$/.test(v) ? v + '-01' : v) : null
    return d && !Number.isNaN(d.getTime()) ? d.getUTCFullYear() : null
  }
  const s = year(start)
  if (s === null) return ''
  if (!end) return `${s} – ${t('journey.present')}`
  const e = year(end)
  return e === null || e === s ? String(s) : `${s} – ${e}`
}
