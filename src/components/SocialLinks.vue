<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import UiIcon from '@/components/ui/UiIcon.vue'
import { mailtoHref, safeHttpUrl } from '@/utils/url'

// Ikon tautan: email + `socials` ({ platform: url }) dari /profile.
// Nama platform adalah nama merek (tidak diterjemahkan). Platform tak dikenal memakai ikon umum.
const KNOWN = {
  linkedin: { icon: 'linkedin', label: 'LinkedIn', order: 1 },
  github: { icon: 'github', label: 'GitHub', order: 2 },
  twitter: { icon: 'twitter', label: 'X', order: 3 },
  x: { icon: 'twitter', label: 'X', order: 3 },
  facebook: { icon: 'facebook', label: 'Facebook', order: 4 },
  instagram: { icon: 'instagram', label: 'Instagram', order: 5 },
}

const props = defineProps({
  email: { type: String, default: null },
  socials: { type: Object, default: () => ({}) },
})
const { t } = useI18n()

const items = computed(() => {
  const list = []
  const mail = mailtoHref(props.email)
  if (mail) list.push({ key: 'email', href: mail, icon: 'mail', label: t('contact.email'), order: 0, external: false })
  for (const [name, raw] of Object.entries(props.socials || {})) {
    const href = safeHttpUrl(raw)
    if (!href) continue
    const k = KNOWN[String(name).toLowerCase()]
    list.push({
      key: name, href, external: true, order: k ? k.order : 99,
      icon: k ? k.icon : 'globe',
      label: k ? k.label : String(name).charAt(0).toUpperCase() + String(name).slice(1),
    })
  }
  return list.sort((a, b) => a.order - b.order)
})
</script>

<template>
  <ul v-if="items.length" class="social" :aria-label="t('hero.social')">
    <li v-for="i in items" :key="i.key">
      <a
        class="social__link"
        :href="i.href"
        :aria-label="i.label"
        :title="i.label"
        :target="i.external ? '_blank' : undefined"
        :rel="i.external ? 'noopener noreferrer' : undefined"
      ><UiIcon :name="i.icon" :size="16" /></a>
    </li>
  </ul>
</template>

<style scoped>
.social { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); margin: 0; padding: 0; list-style: none; }
.social__link {
  display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px;
  border-radius: var(--radius); border: 1px solid var(--color-border); background: var(--color-background);
  color: var(--color-muted); text-decoration: none;
  transition: color var(--dur-state) var(--ease-state), border-color var(--dur-state) var(--ease-state);
}
@media (max-width: 767.98px) { .social__link { width: 44px; height: 44px; } }
.social__link:hover { color: var(--color-primary); border-color: var(--color-primary); }
.social__link:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
</style>
