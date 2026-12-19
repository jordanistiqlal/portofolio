import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

// Scroll-spy tanpa observer: tiap scroll (dibatasi rAF) memilih section yang puncaknya paling dekat
// di bawah garis `offset`. Membaca DOM saat itu juga, jadi section yang muncul belakangan (setelah data
// dimuat) tetap terdeteksi. Tidak menulis ke URL; hash dimiliki router.
export function useActiveSection(getIds, { offset = 120 } = {}) {
  const active = ref(null)
  const route = useRoute()
  let raf = 0

  function compute() {
    raf = 0
    let best = null
    let bestTop = -Infinity
    let first = null
    let last = null
    for (const id of getIds()) {
      const el = document.getElementById(id)
      if (!el) continue
      const top = el.getBoundingClientRect().top
      if (first === null || top < first.top) first = { id, top }
      if (last === null || top > last.top) last = { id, top }
      if (top <= offset && top > bestTop) { best = id; bestTop = top }
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    active.value = atBottom && last ? last.id : best ?? first?.id ?? null
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(compute) }

  onMounted(() => {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    if (raf) cancelAnimationFrame(raf)
  })
  // Setelah pindah route/halaman, DOM baru belum tentu siap pada frame berikutnya.
  watch(() => route.fullPath, () => { schedule(); setTimeout(schedule, 400) })

  return { active, refresh: schedule }
}
