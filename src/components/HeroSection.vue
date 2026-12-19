<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { sectionId } from '@/config/sections'
import { formatYearsExperience } from '@/i18n/format'
import { mailtoHref, safeHttpUrl } from '@/utils/url'
import AsyncSection from './AsyncSection.vue'
import SocialLinks from './SocialLinks.vue'
import UiButton from './ui/UiButton.vue'
import UiChip from './ui/UiChip.vue'
import UiIcon from './ui/UiIcon.vue'
import UiSkeleton from './ui/UiSkeleton.vue'
import UiStat from './ui/UiStat.vue'

const { t, n } = useI18n()
const { lang, localePath } = useLocale()
const { profile, stats } = useSiteData()

const p = computed(() => profile.data.value || {})
// Profil belum diisi di API (404) bukan kegagalan koneksi: tampilkan hero tanpa data, bukan error + "Coba lagi".
const profileStatus = computed(() => (profile.error.value?.notFound ? 'ready' : profile.status.value))
const photo = computed(() => safeHttpUrl(p.value.photo_url))
// Foto yang gagal dimuat (URL mati/kedaluwarsa) disembunyikan, bukan ditampilkan sebagai gambar pecah.
const photoFailed = ref(false)
watch(photo, () => { photoFailed.value = false })
const cvUrl = computed(() => safeHttpUrl(p.value.cv_url))
const mail = computed(() => mailtoHref(p.value.email))
const availability = computed(() => (p.value.availability ? t(`availability.${p.value.availability}`) : ''))
const projectsLink = computed(() => ({ path: localePath('/'), hash: '#' + sectionId('projects') }))

// Tile tanpa nilai (null/0) tidak dirender; bila semuanya kosong, seluruh strip hilang.
const tiles = computed(() => {
  const d = stats.data.value || {}
  const count = (v) => (Number(v) > 0 ? n(Number(v)) : '')
  return [
    { key: 'years', value: formatYearsExperience(d.years_experience, lang.value), label: t('stats.yearsExperience') },
    { key: 'projects', value: count(d.total_projects), label: t('stats.projects') },
    { key: 'tech', value: count(d.total_technologies), label: t('stats.technologies') },
    { key: 'research', value: count(d.research_count), label: t('stats.research') },
  ].filter((x) => x.value)
})
</script>

<template>
  <section id="about" class="hero" aria-labelledby="hero-name">
    <div class="hero__inner ui-container">
      <AsyncSection :status="profileStatus" @retry="profile.reload()">
        <template #skeleton>
          <div class="hero__grid" aria-hidden="true">
            <div class="hero__text">
              <UiSkeleton width="220px" height="28px" radius="var(--radius-full)" />
              <UiSkeleton width="min(420px, 90%)" height="52px" />
              <UiSkeleton width="60%" height="20px" />
              <UiSkeleton width="min(520px, 100%)" height="72px" />
            </div>
            <div class="hero__photo"><UiSkeleton height="100%" radius="var(--radius-lg)" /></div>
          </div>
        </template>

        <div class="hero__grid">
          <div class="hero__text">
            <UiChip v-if="availability" tone="success" dot>{{ availability }}</UiChip>

            <div class="hero__titles">
              <h1 id="hero-name" class="hero__name">{{ p.full_name }}</h1>
              <p v-if="p.headline" class="hero__headline">{{ p.headline }}</p>
            </div>

            <p v-if="p.summary" class="hero__summary">{{ p.summary }}</p>

            <div class="hero__cta">
              <UiButton :to="projectsLink" class="hero__cta-main">{{ t('actions.viewProjects') }}</UiButton>
              <UiButton v-if="cvUrl" variant="secondary" :href="cvUrl" external class="hero__cta-main">{{ t('actions.downloadCv') }}</UiButton>
              <UiButton v-if="mail" variant="tertiary" :href="mail" class="hero__cta-link">
                {{ t('actions.contactMe') }}<template #icon-end><UiIcon name="arrow-right" /></template>
              </UiButton>
            </div>

            <SocialLinks :email="p.email" :socials="p.socials" />
          </div>

          <div v-if="photo && !photoFailed" class="hero__photo">
            <div class="hero__photo-frame">
              <span class="hero__photo-blob" aria-hidden="true" />
              <div class="hero__photo-img">
                <img :src="photo" :alt="t('hero.portraitAlt', { name: p.full_name || '' })" width="360" height="480" fetchpriority="high" decoding="async" @error="photoFailed = true">
              </div>
            </div>
          </div>
        </div>
      </AsyncSection>

      <AsyncSection v-if="stats.status.value !== 'ready' || tiles.length" class="hero__stats-wrap" :status="stats.status.value" @retry="stats.reload()">
        <template #skeleton>
          <div class="hero__stats" aria-hidden="true">
            <UiSkeleton v-for="i in 4" :key="i" height="88px" radius="var(--radius-md)" />
          </div>
        </template>
        <ul class="hero__stats" :aria-label="t('hero.figures')">
          <li v-for="s in tiles" :key="s.key"><UiStat :value="s.value" :label="s.label" /></li>
        </ul>
      </AsyncSection>
    </div>
  </section>
</template>

<style scoped>
.hero {
  text-align: left; font-family: var(--font-body); color: var(--color-text-primary);
  padding: 32px 0 var(--section-y);
  background: linear-gradient(to bottom, color-mix(in srgb, var(--color-primary-soft) 60%, transparent), var(--color-background));
  border-bottom: 1px solid var(--color-border);
}
.hero__grid { display: grid; grid-template-columns: 1fr; gap: var(--gutter-lg); align-items: center; }
.hero__text { display: flex; flex-direction: column; align-items: flex-start; gap: var(--gutter-md); min-width: 0; }
.hero__titles { display: flex; flex-direction: column; gap: 6px; }
.hero__name {
  margin: 0; color: var(--color-text-primary); text-wrap: balance; overflow-wrap: anywhere;
  font: var(--fw-display-lg) var(--fs-display-lg)/var(--lh-display-lg) var(--font-display); letter-spacing: var(--ls-display-lg);
}
.hero__headline { margin: 0; color: var(--color-text-secondary); font: var(--fw-title-sm) var(--fs-title-sm)/var(--lh-title-sm) var(--font-body); }
.hero__summary { margin: 0; max-width: 65ch; text-wrap: pretty; color: var(--color-text-secondary); font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); }
.hero__cta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; width: 100%; }
.hero__cta-main { flex: 1 1 140px; }

.hero__photo { display: flex; justify-content: center; padding-top: var(--gutter-sm); }
.hero__photo-frame { position: relative; width: 100%; max-width: 280px; }
.hero__photo-blob {
  position: absolute; inset: -12px; border-radius: var(--radius-lg); transform: rotate(-2deg);
  background: var(--color-primary-soft); border: 1px solid var(--color-border);
}
.hero__photo-img {
  position: relative; aspect-ratio: 3 / 4; overflow: hidden; border-radius: var(--radius-lg);
  background: var(--color-surface); border: 1px solid var(--color-border);
}
.hero__photo-img img { display: block; width: 100%; height: 100%; object-fit: cover; }

.hero__stats-wrap { margin-top: var(--gutter-lg); }
.hero__stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin: 0; padding: 0; list-style: none; align-items: stretch; }

@media (min-width: 768px) {
  .hero { padding-top: 64px; }
  .hero__cta-main { flex: 0 0 auto; }
  .hero__stats-wrap { margin-top: 64px; }
  .hero__stats { gap: var(--gutter-lg); }
}
@media (min-width: 1024px) {
  .hero__grid { grid-template-columns: 7fr 5fr; gap: var(--gutter-xl); }
  .hero__text { gap: var(--gutter-lg); }
  .hero__photo { justify-content: flex-end; }
  .hero__photo-frame { max-width: 360px; }
  .hero__photo-blob { inset: -16px; }
  .hero__summary { font-size: var(--fs-body-lg); line-height: var(--lh-body-lg); }
  .hero__headline { font-size: var(--fs-title-md); line-height: var(--lh-title-md); letter-spacing: var(--ls-title-md); }
  .hero__stats { grid-template-columns: repeat(4, 1fr); }
}
</style>
