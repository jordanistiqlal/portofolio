import { unref } from 'vue'
import { api } from '@/services'
import { useLocale } from './useLocale'
import { useResource } from './useResource'

// Satu composable per resource publik. Semuanya ikut bahasa route dan memuat ulang saat bahasa berganti.
// Argumen berupa ref/nilai biasa; perubahan ref memicu muat ulang.

export function useProfile() {
  const { lang } = useLocale()
  return useResource((o) => api.getProfile(o), { lang })
}

export function useStats() {
  const { lang } = useLocale()
  return useResource((o) => api.getStats(o), { lang })
}

export function useExperiences(type) {
  const { lang } = useLocale()
  return useResource((o) => api.getExperiences({ type: unref(type) }, o), { lang, watch: [type].filter(Boolean) })
}

export function useLanguages() {
  const { lang } = useLocale()
  return useResource((o) => api.getLanguages(o), { lang })
}

export function useCertifications(category) {
  const { lang } = useLocale()
  return useResource((o) => api.getCertifications({ category: unref(category) }, o), { lang, watch: [category].filter(Boolean) })
}

// Untuk section Skills: dikelompokkan per kategori, hanya yang `show_in_skills`.
export function useSkills() {
  const { lang } = useLocale()
  return useResource((o) => api.getTechnologies({ group: 'category', inSkills: true }, o), { lang })
}

export function useFeaturedProjects() {
  const { lang } = useLocale()
  return useResource((o) => api.getFeaturedProjects(o), { lang })
}

// params: ref/objek { category, tech, year, q, featured, sort, page, perPage }
export function useProjects(params) {
  const { lang } = useLocale()
  return useResource((o) => api.getProjects(unref(params) || {}, o), { lang, watch: [params].filter(Boolean) })
}

// slug: ref/string. Slug tidak ada atau privat -> error.value.notFound === true
export function useProject(slug) {
  const { lang } = useLocale()
  return useResource((o) => api.getProject(unref(slug), o), { lang, watch: [slug].filter(Boolean) })
}
