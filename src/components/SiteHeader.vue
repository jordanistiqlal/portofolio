<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { useActiveSection } from '@/composables/useActiveSection'
import { NAV } from '@/config/sections'
import { isSectionHidden } from '@/composables/useSectionVisibility'
import { brandName } from '@/utils/name'
import { safeHttpUrl } from '@/utils/url'
import LangSwitch from './LangSwitch.vue'
import UiButton from './ui/UiButton.vue'
import UiIcon from './ui/UiIcon.vue'
import UiSkeleton from './ui/UiSkeleton.vue'

const { t } = useI18n()
const route = useRoute()
const { localePath } = useLocale()
const { profile } = useSiteData()

const items = computed(() => NAV.filter((n) => n.enabled && !isSectionHidden(n.key)))
const { active } = useActiveSection(() => items.value.map((n) => n.id))
const onHome = computed(() => route.name === 'home')

const brand = computed(() => brandName(profile.data.value?.full_name))
const cvUrl = computed(() => safeHttpUrl(profile.data.value?.cv_url))
const to = (id) => ({ path: localePath('/'), hash: '#' + id })

// Drawer mobile
const open = ref(false)
const toggle = ref(null)
const drawer = ref(null)
const close = (focusToggle = false) => {
  open.value = false
  if (focusToggle) nextTick(() => toggle.value?.focus())
}
function onKeydown(e) {
  if (e.key === 'Escape' && open.value) close(true)
}
watch(() => route.fullPath, () => close())

let mq = null
const onMq = (e) => { if (e.matches) open.value = false }
onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  mq = window.matchMedia('(min-width: 768px)')
  mq.addEventListener('change', onMq)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  mq?.removeEventListener('change', onMq)
})
</script>

<template>
  <header class="site-header">
    <div class="site-header__bar ui-container">
      <RouterLink class="site-header__brand" :to="localePath('/')" :aria-label="t('nav.home')">
        <template v-if="brand">{{ brand }}<span class="site-header__dot">.</span></template>
        <UiSkeleton v-else-if="profile.isLoading.value" width="120px" height="20px" />
      </RouterLink>

      <nav class="site-header__nav" :aria-label="t('nav.primary')">
        <RouterLink
          v-for="n in items"
          :key="n.key"
          :to="to(n.id)"
          :class="['site-header__link', { 'is-active': onHome && active === n.id }]"
          :aria-current="onHome && active === n.id ? 'location' : undefined"
        >{{ t(n.label) }}</RouterLink>
      </nav>

      <div class="site-header__actions">
        <LangSwitch />
        <UiButton v-if="cvUrl" class="site-header__cv" size="sm" :href="cvUrl" external>{{ t('actions.downloadCv') }}</UiButton>
        <button
          ref="toggle"
          type="button"
          class="site-header__burger"
          :aria-expanded="String(open)"
          aria-controls="mobile-nav-drawer"
          :aria-label="open ? t('nav.closeMenu') : t('nav.openMenu')"
          @click="open = !open"
        ><UiIcon :name="open ? 'x' : 'menu'" :size="16" /></button>
      </div>
    </div>

    <nav v-show="open" id="mobile-nav-drawer" ref="drawer" class="site-header__drawer" :aria-label="t('nav.primary')">
      <RouterLink
        v-for="n in items"
        :key="n.key"
        :to="to(n.id)"
        :class="['site-header__dlink', { 'is-active': onHome && active === n.id }]"
        :aria-current="onHome && active === n.id ? 'location' : undefined"
        @click="close()"
      >{{ t(n.label) }}</RouterLink>
      <UiButton v-if="cvUrl" :href="cvUrl" external>{{ t('actions.downloadCv') }}</UiButton>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky; top: 0; z-index: 50; text-align: left;
  background: var(--color-background); border-bottom: 1px solid var(--color-border);
  font-family: var(--font-body);
}
.site-header__bar { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-lg); height: 56px; }
.site-header__brand {
  flex: none; display: inline-flex; align-items: center; min-width: 40px; text-decoration: none;
  color: var(--color-text-primary);
  font: var(--fw-headline-sm) var(--fs-headline-sm)/var(--lh-headline-sm) var(--font-display); letter-spacing: -0.025em;
}
.site-header__brand:hover { color: var(--color-text-primary); }
.site-header__dot { color: var(--color-primary); }
.site-header__nav { display: none; align-items: center; gap: var(--gutter-lg); }
.site-header__link {
  display: inline-block; padding: 20px 0 18px; border-bottom: 2px solid transparent; text-decoration: none;
  color: var(--color-text-secondary);
  font: var(--fw-label-lg) var(--fs-label-lg)/var(--lh-label-lg) var(--font-body);
  transition: color var(--dur-state) var(--ease-state), border-color var(--dur-state) var(--ease-state);
}
.site-header__link:hover { color: var(--color-text-primary); }
.site-header__link.is-active { color: var(--color-text-primary); border-bottom-color: var(--color-primary); }
.site-header__actions { flex: none; display: flex; align-items: center; gap: var(--gutter-sm); }
.site-header__cv { display: none; }
.site-header__burger {
  display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0;
  border-radius: var(--radius); border: 1px solid var(--color-border); background: var(--color-background);
  color: var(--color-text-primary); cursor: pointer; transition: border-color var(--dur-state) var(--ease-state);
}
.site-header__burger:hover { border-color: var(--color-primary); }
.site-header__burger:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.site-header__drawer {
  display: flex; flex-direction: column; gap: var(--gutter-sm);
  padding: var(--gutter-md) var(--container-x); border-top: 1px solid var(--color-border); background: var(--color-background);
}
.site-header__dlink {
  display: flex; align-items: center; min-height: 44px; padding: 0; text-decoration: none; color: var(--color-text-secondary);
  font: var(--fw-label-lg) var(--fs-label-lg)/var(--lh-label-lg) var(--font-body);
}
.site-header__dlink.is-active { color: var(--color-primary); }
.site-header__dlink:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }

@media (min-width: 768px) {
  .site-header__bar { height: 64px; }
  .site-header__nav { display: flex; }
  .site-header__cv { display: inline-flex; }
  .site-header__burger, .site-header__drawer { display: none !important; }
}
</style>
