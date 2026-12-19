// Helper murni untuk prefix bahasa di URL. `en` = tanpa prefix, `id` = `/id`.
export const LANGS = ['en', 'id']
export const DEFAULT_LANG = 'en'
const STORAGE_KEY = 'lang'

export function langFromPath(path) {
  return path === '/id' || path.startsWith('/id/') ? 'id' : 'en'
}

export function stripLang(path) {
  if (path === '/id') return '/'
  return path.startsWith('/id/') ? path.slice(3) : path
}

export function withLang(path, lang) {
  const clean = stripLang(path)
  if (lang !== 'id') return clean
  return clean === '/' ? '/id' : '/id' + clean
}

// localStorage hanya dipakai di browser dan boleh gagal (mode privat, diblokir).
export function getStoredLang() {
  try {
    const v = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    return LANGS.includes(v) ? v : null
  } catch {
    return null
  }
}

export function storeLang(lang) {
  try {
    if (typeof localStorage !== 'undefined' && LANGS.includes(lang)) localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* abaikan */
  }
}

export function detectBrowserLang() {
  const nav = typeof navigator !== 'undefined' ? (navigator.language || '').toLowerCase() : ''
  return nav.startsWith('id') ? 'id' : 'en'
}
