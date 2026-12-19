<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import UiCard from '@/components/ui/UiCard.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import { useLocale } from '@/composables/useLocale'
import { CASE_STUDY_ENABLED } from '@/config/sections'
import { projectYears, splitTech } from '@/utils/projects'
import { safeHttpUrl } from '@/utils/url'

const props = defineProps({
  project: { type: Object, required: true },
  // featured: kartu besar dengan footer aksi. compact: kartu grid.
  variant: { type: String, default: 'compact', validator: (v) => ['featured', 'compact'].includes(v) },
})

const { t, te } = useI18n()
const { localePath } = useLocale()

const cover = computed(() => safeHttpUrl(props.project.cover))
const coverFailed = ref(false)

// Label dari locale untuk enum yang dikenal; nilai tak dikenal tampil apa adanya (jangan kosong).
const label = (group, v) => (te(`projects.${group}.${v}`) ? t(`projects.${group}.${v}`) : String(v))
const categories = computed(() => (Array.isArray(props.project.category) ? props.project.category : [props.project.category]).filter(Boolean).map((c) => label('category', c)))
const categoryText = computed(() => categories.value.join(' · '))
const status = computed(() => props.project.status || '')
const statusText = computed(() => (status.value ? label('status', status.value) : ''))
const years = computed(() => projectYears(props.project.period))
const yearText = computed(() => {
  const y = years.value
  if (!y) return ''
  return y.end && !y.single ? `${y.start}–${y.end}` : String(y.start)
})
const techLimit = computed(() => (props.variant === 'featured' ? 3 : 2))
const tech = computed(() => splitTech(props.project.technologies, techLimit.value))
const members = computed(() => (Array.isArray(props.project.members) ? props.project.members.map((m) => m?.name).filter(Boolean) : []))
const blurb = computed(() => props.project.summary || (members.value.length ? t('projects.with', { names: members.value.join(', ') }) : ''))
const to = computed(() => (CASE_STUDY_ENABLED && props.project.slug ? localePath(`/projects/${encodeURIComponent(props.project.slug)}`) : null))
</script>

<template>
  <UiCard variant="action" :class="['pcard', `pcard--${variant}`]">
    <template #media>
      <img v-if="cover && !coverFailed" :src="cover" :alt="t('projects.coverAlt', { title: project.title })" loading="lazy" decoding="async" width="640" height="400" @error="coverFailed = true">
      <span v-else class="pcard__ph" aria-hidden="true"><UiIcon name="layers" :size="28" /></span>
    </template>

    <div class="pcard__meta">
      <span v-if="categoryText" :class="variant === 'featured' ? 'pcard__cat' : 'pcard__cat-plain'">{{ categoryText }}</span>
      <span class="pcard__side">
        <span v-if="statusText" :class="['pcard__status', `pcard__status--${status}`]">
          <span v-if="status === 'live'" class="pcard__dot" aria-hidden="true" />{{ statusText }}
        </span>
        <span v-if="yearText" class="pcard__year ui-tabular">{{ yearText }}</span>
      </span>
    </div>

    <div>
      <h3 class="pcard__title">
        <RouterLink v-if="to" :to="to" class="pcard__link">{{ project.title }}</RouterLink>
        <template v-else>{{ project.title }}</template>
      </h3>
      <p v-if="blurb" class="pcard__blurb">{{ blurb }}</p>
    </div>

    <ul v-if="tech.shown.length" class="pcard__tech" :aria-label="t('journey.technologies')">
      <li v-for="x in tech.shown" :key="x.slug || x.name">{{ x.name }}</li>
      <li v-if="tech.rest" class="ui-tabular" :title="t('projects.moreTech', tech.rest)">+{{ tech.rest }}</li>
    </ul>

    <template v-if="variant === 'featured' && to" #footer>
      <RouterLink :to="to" class="pcard__cta">
        {{ t('actions.caseStudy') }}
        <span class="ui-sr-only">: {{ project.title }}</span>
        <UiIcon name="arrow-right" :size="16" />
      </RouterLink>
    </template>
  </UiCard>
</template>

<style scoped>
.pcard { text-align: left; }
.pcard__ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--color-muted); background: var(--color-surface); }
.pcard__meta { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-sm); flex-wrap: wrap; }
.pcard__cat {
  padding: 2px 10px; border-radius: var(--radius-full); background: var(--color-primary-soft); color: var(--color-on-primary-soft);
  font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body);
}
.pcard__cat-plain, .pcard__year { font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body); color: var(--color-text-secondary); }
.pcard__side { display: inline-flex; align-items: center; gap: var(--gutter-xs); margin-left: auto; }
.pcard__status {
  display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: var(--radius-full);
  background: var(--color-surface); border: 1px solid var(--color-border); color: var(--color-text-secondary);
  font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body);
}
.pcard__status--live { background: var(--color-success-soft); border-color: transparent; color: var(--color-on-success-soft); }
.pcard__status--research { background: var(--color-amber-soft); border-color: transparent; color: var(--color-on-amber-soft); }
.pcard__dot { width: 6px; height: 6px; border-radius: 50%; background: var(--color-success); }
.pcard__title { margin: 0 0 4px; font: var(--fw-title-md) var(--fs-title-md)/var(--lh-title-md) var(--font-display); letter-spacing: var(--ls-title-md); color: var(--color-text-primary); overflow-wrap: anywhere; float: none; text-align: left; }
.pcard--compact .pcard__title { font-size: var(--fs-title-sm); line-height: var(--lh-title-sm); }
.pcard__link { color: inherit; text-decoration: none; }
.pcard__link:hover { color: var(--color-primary); text-decoration: underline; }
.pcard__link:focus-visible, .pcard__cta:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; border-radius: 2px; }
.pcard__blurb {
  margin: 0; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); color: var(--color-text-secondary);
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}
.pcard__tech { display: flex; flex-wrap: wrap; gap: var(--gutter-xs); margin: auto 0 0; padding: 0; list-style: none; }
.pcard__tech li {
  padding: 2px 10px; border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border);
  color: var(--color-text-secondary); font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body);
}
.pcard__cta {
  display: inline-flex; align-items: center; gap: 4px; color: var(--color-primary); text-decoration: none;
  font: var(--fw-label-lg) var(--fs-label-lg)/var(--lh-label-lg) var(--font-body);
}
.pcard__cta:hover { text-decoration: underline; }
</style>
