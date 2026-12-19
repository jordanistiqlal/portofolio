import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SLUG } from '@/utils/projects'

// Detail proyek hidup di query `?project=<slug>`: bisa dibagikan, tombol Back menutupnya, dan halaman di belakangnya tidak ikut berpindah.
export function useProjectModal() {
  const route = useRoute()
  const router = useRouter()

  const slug = computed(() => {
    const v = Array.isArray(route.query.project) ? route.query.project[0] : route.query.project
    return typeof v === 'string' && SLUG.test(v) ? v : ''
  })

  // Tanpa hash: kalau tidak, scrollBehavior menggulir lagi ke section saat modal dibuka.
  const to = (s) => ({ path: route.path, query: { ...route.query, project: s }, hash: '' })

  function close() {
    if (!slug.value) return
    // Dibuka dari halaman ini => kembali satu langkah agar riwayat tidak menumpuk. Dibuka dari tautan langsung => ganti saja.
    const back = typeof window !== 'undefined' ? window.history.state?.back : null
    if (typeof back === 'string' && !back.includes('project=')) { router.back(); return }
    const { project, ...rest } = route.query
    router.replace({ path: route.path, query: rest, hash: '' })
  }

  return { slug, to, close }
}
