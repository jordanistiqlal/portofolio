import { inject, provide } from 'vue'
import { useProfile, useSkills, useStats } from './useApi'

const KEY = Symbol('site-data')

// Dipanggil sekali di App.vue agar header dan hero berbagi satu permintaan profile/stats,
// serta Skills dan Projects berbagi satu permintaan teknologi.
export function provideSiteData() {
  const data = { profile: useProfile(), stats: useStats(), skills: useSkills() }
  provide(KEY, data)
  return data
}

export function useSiteData() {
  const data = inject(KEY, null)
  if (!data) throw new Error('useSiteData() dipanggil di luar App (provideSiteData belum dipasang)')
  return data
}
