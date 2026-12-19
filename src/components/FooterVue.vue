<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSiteData } from '@/composables/useSiteData'
import UiIcon from '@/components/ui/UiIcon.vue'

const { t } = useI18n()
const { profile } = useSiteData()

const year = new Date().getFullYear()
const name = computed(() => profile.data.value?.full_name || '')

// Tombol kembali ke atas muncul setelah pengunjung menggulir jauh.
const showTop = ref(false)
const onScroll = () => { showTop.value = window.scrollY > 500 }
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

function toTop() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner ui-container">
      <p class="site-footer__copy">© {{ name ? `${year} ${name}` : year }}</p>
    </div>
    <button v-show="showTop" type="button" class="site-footer__top" :aria-label="t('actions.backToTop')" @click="toTop">
      <UiIcon name="arrow-up" :size="20" />
    </button>
  </footer>
</template>

<style scoped>
.site-footer { background: var(--color-text-primary); color: var(--color-border); text-align: center; font-family: var(--font-body); }
.site-footer__inner { padding-block: var(--gutter-lg); }
.site-footer__copy { margin: 0; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); }
.site-footer__top {
  position: fixed; right: var(--gutter-lg); bottom: var(--gutter-lg); z-index: 40;
  display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0;
  border: 0; border-radius: var(--radius); background: var(--color-primary); color: var(--color-on-primary); cursor: pointer;
  transition: background-color var(--dur-state) var(--ease-state);
}
.site-footer__top:hover { background: var(--color-on-primary-soft); }
.site-footer__top:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 3px; }
</style>
