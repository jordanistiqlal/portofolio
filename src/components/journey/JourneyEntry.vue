<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import UiIcon from '@/components/ui/UiIcon.vue'
import { useLocale } from '@/composables/useLocale'
import { useProjectModal } from '@/composables/useProjectModal'
import { CASE_STUDY_ENABLED } from '@/config/sections'
import { formatDuration, formatPeriod, formatYearRange } from '@/i18n/format'
import { categoryOf, showStepper, stepperPositions, subline } from '@/utils/journey'
import { safeHttpUrl } from '@/utils/url'

const props = defineProps({
  entry: { type: Object, required: true },
  // Sisi kartu pada layar lebar: 'left' | 'right' (bergantian). Layar kecil selalu satu kolom.
  side: { type: String, default: 'right' },
})

const { t } = useI18n()
const { lang } = useLocale()
const { to: modalTo } = useProjectModal()

const ICON = { 'software-developer': 'building-2', education: 'graduation-cap' }
const category = computed(() => categoryOf(props.entry))
const catLabel = computed(() => category.value.label || (category.value.slug === 'others' ? t('journey.others') : category.value.slug))
const catStyle = computed(() => (category.value.color ? { '--jc': category.value.color } : undefined))
const logo = computed(() => safeHttpUrl(props.entry.logo_url))
const logoFailed = ref(false)

const period = computed(() =>
  props.entry.type === 'education'
    ? formatYearRange(props.entry.start_date, props.entry.end_date)
    : formatPeriod(props.entry.start_date, props.entry.end_date, lang.value),
)
const duration = computed(() => formatDuration(props.entry.duration_months))
const sub = computed(() => subline(props.entry))
const steps = computed(() => (showStepper(props.entry) ? stepperPositions(props.entry) : []))
const tech = computed(() => (Array.isArray(props.entry.technologies) ? props.entry.technologies.filter((x) => x?.name) : []))
const highlights = computed(() => (Array.isArray(props.entry.highlights) ? props.entry.highlights.filter(Boolean) : []))
const related = computed(() => (Array.isArray(props.entry.related_projects) ? props.entry.related_projects.filter((p) => p?.title) : []))
const projectPath = (slug) => modalTo(slug)
</script>

<template>
  <li :class="['jentry', `jentry--${category.slug}`, `jentry--${side}`]" :style="catStyle">
    <div class="jentry__when">
      <p v-if="period" class="jentry__period ui-tabular">{{ period }}</p>
      <p v-if="duration" class="jentry__duration ui-tabular">{{ duration }}</p>
    </div>

    <div class="jentry__rail" aria-hidden="true"><span class="jentry__dot" /></div>

    <article class="jentry__card">
      <div class="jentry__id">
        <div class="jentry__logo">
          <img v-if="logo && !logoFailed" :src="logo" alt="" loading="lazy" width="44" height="44" @error="logoFailed = true">
          <UiIcon v-else :name="ICON[category.slug] || 'briefcase'" :size="20" />
        </div>
        <div class="jentry__titles">
          <div class="jentry__title-row">
            <h3 class="jentry__org">{{ entry.organization }}</h3>
            <span class="jentry__badge">{{ catLabel }}</span>
          </div>
          <p v-if="sub" class="jentry__sub">{{ sub }}</p>
        </div>
      </div>

      <ol v-if="steps.length" class="jentry__steps">
        <template v-for="(p, i) in steps" :key="i">
          <li v-if="i > 0" class="jentry__arrow" aria-hidden="true"><UiIcon name="arrow-right" :size="16" /></li>
          <li :class="['jentry__step', { 'is-last': i === steps.length - 1 }]">
            <span class="jentry__step-dot" aria-hidden="true" />
            <span>
              {{ p.title }}
              <template v-if="p.title && p.start_date"> · </template>
              <span v-if="p.start_date" class="ui-tabular">{{ formatPeriod(p.start_date, p.end_date, lang) }}</span>
            </span>
          </li>
        </template>
      </ol>

      <p v-if="entry.summary" class="jentry__summary">{{ entry.summary }}</p>
      <ul v-if="highlights.length" class="jentry__list" :aria-label="t('journey.highlights')">
        <li v-for="(h, i) in highlights" :key="i">{{ h }}</li>
      </ul>
      <ul v-if="tech.length" class="jentry__tech" :aria-label="t('journey.technologies')">
        <li v-for="x in tech" :key="x.slug || x.name">{{ x.name }}</li>
      </ul>
      <p v-if="related.length" class="jentry__related">
        <span class="jentry__related-label">{{ t('journey.relatedProjects') }}:</span>
        <template v-for="(p, i) in related" :key="p.slug || p.title">
          <span v-if="i > 0" class="jentry__sep" aria-hidden="true">·</span>
          <RouterLink v-if="CASE_STUDY_ENABLED && p.slug" :to="projectPath(p.slug)" class="jentry__link">{{ p.title }}</RouterLink>
          <span v-else class="jentry__plain">{{ p.title }}</span>
        </template>
      </p>
    </article>
  </li>
</template>

<style scoped>
/* Mobile: rel 24px di kiri (garis + ketupat), waktu di atas kartu. */
.jentry {
  --jc: var(--color-primary);
  --jc-soft: color-mix(in srgb, var(--jc) 12%, #fff); --jc-on: color-mix(in srgb, var(--jc) 72%, #000);
  text-align: left; display: grid; grid-template-columns: 24px minmax(0, 1fr); column-gap: var(--gutter-md); row-gap: 4px;
  grid-template-areas: 'rail when' 'rail card'; align-items: start; list-style: none; margin: 0; padding: 0;
}

.jentry__when { grid-area: when; padding-top: 2px; }
.jentry__period { margin: 0; font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body); color: var(--color-text-primary); }
.jentry__duration { margin: 0; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); color: var(--color-text-secondary); }

.jentry__rail { grid-area: rail; display: flex; justify-content: center; padding-top: 6px; position: relative; z-index: 1; }
/* Ketupat: persegi diputar 45 derajat; cincin warna latar memutus garis di belakangnya. */
.jentry__dot { width: 14px; height: 14px; border-radius: 3px; transform: rotate(45deg); background: var(--jc); box-shadow: 0 0 0 4px var(--color-background); }

.jentry__card {
  grid-area: card; min-width: 0; text-align: left;
  background: var(--color-background); border: 1px solid var(--color-border); border-left: 3px solid var(--jc); border-radius: var(--radius-md);
  padding: var(--card-pad); transition: box-shadow var(--dur-state) var(--ease-state);
}
.jentry__card:hover { box-shadow: var(--shadow-md); }
.jentry__id { display: flex; align-items: flex-start; gap: var(--gutter-md); min-width: 0; }
.jentry__logo {
  width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; overflow: hidden;
  border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--jc-soft); color: var(--jc-on);
}
.jentry__logo img { width: 100%; height: 100%; object-fit: contain; background: #fff; }
.jentry__titles { min-width: 0; }
.jentry__title-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); }
.jentry__org { margin: 0; font: var(--fw-title-md) var(--fs-title-md)/var(--lh-title-md) var(--font-display); letter-spacing: var(--ls-title-md); color: var(--color-text-primary); overflow-wrap: anywhere; }
.jentry__badge {
  padding: 2px 10px; border-radius: var(--radius-full); background: var(--jc-soft); color: var(--jc-on); border: 1px solid transparent;
  font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body);
}
.jentry__sub { margin: 2px 0 0; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); color: var(--color-text-secondary); }

.jentry__steps {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); margin: var(--gutter-md) 0 0; padding: var(--gutter-md) 0 0;
  border-top: 1px solid var(--color-border); list-style: none; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body);
}
.jentry__arrow { display: inline-flex; color: var(--color-muted); }
.jentry__step {
  display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: var(--radius-full);
  background: var(--color-surface); border: 1px solid var(--color-border); color: var(--color-text-secondary);
}
.jentry__step-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--color-text-secondary); flex: none; }
.jentry__step.is-last { background: var(--jc-soft); color: var(--jc-on); font-weight: 500; }
.jentry__step.is-last .jentry__step-dot { background: var(--jc); }

.jentry__summary, .jentry__list { font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); color: var(--color-text-secondary); }
.jentry__summary { margin: var(--gutter-md) 0 0; }
.jentry__list { margin: var(--gutter-sm) 0 0; padding-left: 20px; display: grid; gap: 6px; list-style: disc; text-align: left; }
.jentry__list li { display: list-item; margin: 0; padding: 0; }
.jentry__tech { display: flex; flex-wrap: wrap; gap: var(--gutter-sm); margin: var(--gutter-md) 0 0; padding: 0; list-style: none; }
.jentry__tech li {
  padding: 4px 10px; border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border);
  color: var(--color-text-secondary); font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body);
}
.jentry__related {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); margin: var(--gutter-md) 0 0; padding-top: var(--gutter-md);
  border-top: 1px solid var(--color-border); font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body);
}
.jentry__related-label { color: var(--color-text-secondary); font-weight: 500; }
.jentry__link { color: var(--color-primary); font-weight: 500; text-decoration: none; }
.jentry__link:hover { text-decoration: underline; }
.jentry__link:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; border-radius: 2px; }
.jentry__plain { color: var(--color-text-primary); font-weight: 500; }
.jentry__sep { color: var(--color-muted); }

/* Desktop: garis di tengah, kartu bergantian kiri/kanan, tanggal di sisi seberangnya. */
@media (min-width: 768px) {
  .jentry { grid-template-columns: minmax(0, 1fr) 24px minmax(0, 1fr); column-gap: 28px; row-gap: 0; align-items: start; }
  .jentry--left { grid-template-areas: 'card rail when'; }
  .jentry--right { grid-template-areas: 'when rail card'; }
  .jentry--left .jentry__when { text-align: left; padding-top: 4px; }
  .jentry--right .jentry__when { text-align: right; padding-top: 4px; }
  .jentry__rail { padding-top: 22px; }
  .jentry--left .jentry__card { border-left: 1px solid var(--color-border); border-right: 3px solid var(--jc); }
}
@media (prefers-reduced-motion: reduce) { .jentry__card { transition: none; } }
</style>
