import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { langFromPath, storeLang, withLang } from '@/i18n/paths'

export function useLocale() {
  const route = useRoute()
  const router = useRouter()

  const lang = computed(() => langFromPath(route.path))
  const localePath = (path = '/') => withLang(path, lang.value)

  // Bentuk URL halaman yang sama pada bahasa lain (dipakai untuk href dan hreflang).
  const alternate = (target) => ({ path: withLang(route.path, target), query: route.query, hash: route.hash })

  function switchTo(target) {
    storeLang(target)
    if (target === lang.value) return
    return router.push(alternate(target))
  }

  return { lang, localePath, alternate, switchTo }
}
