import { createI18n } from 'vue-i18n'
import en from '@/locales/en.json'
import id from '@/locales/id.json'
import { DEFAULT_LANG } from './paths'

// Hanya label UI. Konten portofolio datang dari API (`?lang=`), bukan dari sini.
export const i18n = createI18n({
  legacy: false,
  locale: DEFAULT_LANG,
  fallbackLocale: DEFAULT_LANG,
  messages: { en, id },
})

export function setLocale(lang) {
  i18n.global.locale.value = lang
  if (typeof document !== 'undefined') document.documentElement.setAttribute('lang', lang)
}
