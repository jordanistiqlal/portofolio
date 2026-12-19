<script setup>
// Case study satu proyek: latar belakang -> pendekatan -> alur -> peran -> hasil -> pelajaran. Tech stack hanya fakta kecil di samping.
// Bagian yang kosong tidak dirender. HTML dari API selalu lewat sanitizeHtml.
import { computed, nextTick, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import UiButton from '@/components/ui/UiButton.vue'
import UiChip from '@/components/ui/UiChip.vue'
import UiErrorState from '@/components/ui/UiErrorState.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import { useProject } from '@/composables/useApi'
import { useLocale } from '@/composables/useLocale'
import { caseStudySections, galleryItems, projectLinks, sanitizeHtml } from '@/utils/caseStudy'
import { projectYears } from '@/utils/projects'
import { safeHttpUrl } from '@/utils/url'

const { t, te } = useI18n()
const route = useRoute()
const { localePath } = useLocale()

const slug = computed(() => String(route.params.slug || ''))
const res = useProject(slug)
const p = computed(() => res.data.value)
const notFound = computed(() => res.isError.value && res.error.value?.notFound)

const label = (group, v) => (te(`projects.${group}.${v}`) ? t(`projects.${group}.${v}`) : String(v))
const categories = computed(() => (Array.isArray(p.value?.category) ? p.value.category : []).map((c) => label('category', c)))
const statusText = computed(() => (p.value?.status ? label('status', p.value.status) : ''))
const cover = computed(() => safeHttpUrl(p.value?.cover))
const sections = computed(() => caseStudySections(p.value).map((s) => (s.type === 'html' ? { ...s, safe: sanitizeHtml(s.html) } : s)).filter((s) => s.type !== 'html' || s.safe))
const gallery = computed(() => galleryItems(p.value?.media))
const links = computed(() => projectLinks(p.value?.links))
const tech = computed(() => (Array.isArray(p.value?.technologies) ? p.value.technologies.filter((x) => x?.name) : []))
const team = computed(() => (Array.isArray(p.value?.members) ? p.value.members.map((m) => m?.name).filter(Boolean) : []))
const period = computed(() => {
  const y = projectYears(p.value?.period)
  if (!y) return ''
  return y.end && !y.single ? `${y.start}–${y.end}` : String(y.start)
})
const related = computed(() => (Array.isArray(p.value?.related) ? p.value.related.filter((r) => r?.slug) : []))
const toc = computed(() => (sections.value.length >= 3 ? sections.value : []))
const sectionId = (s) => `cs-${s.key}`
const home = computed(() => ({ path: localePath('/'), hash: '#projects' }))
const projectTo = (n) => (n?.slug ? localePath(`/projects/${encodeURIComponent(n.slug)}`) : null)

// Data dimuat setelah halaman tampil, jadi tautan langsung ke bagian (#cs-results) baru bisa digulir setelah isinya ada.
watch(() => p.value?.slug, async (v) => {
  if (!v || !route.hash || typeof document === 'undefined') return
  await nextTick()
  const el = document.getElementById(route.hash.slice(1))
  if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
})

const baseTitle = typeof document !== 'undefined' ? document.title : ''
watch(() => p.value?.title, (title) => { if (title && typeof document !== 'undefined') document.title = `${title} | ${baseTitle}` }, { immediate: true })
onBeforeUnmount(() => { if (typeof document !== 'undefined' && baseTitle) document.title = baseTitle })
</script>

<template>
  <main class="cs ui-container">
    <RouterLink :to="home" class="cs__back">← {{ t('caseStudy.back') }}</RouterLink>

    <template v-if="notFound">
      <h1 class="ui-text-headline-lg cs__nf">{{ t('states.notFoundTitle') }}</h1>
      <p class="ui-text-body-lg cs__nf-msg">{{ t('states.notFoundMessage') }}</p>
      <UiButton :to="home">{{ t('actions.backHome') }}</UiButton>
    </template>

    <UiErrorState v-else-if="res.isError.value" :title="t('states.errorTitle')" :message="t('states.errorMessage')" :retry-label="t('actions.retry')" @retry="res.reload" />

    <div v-else-if="res.isLoading.value || !p" :aria-busy="true" class="cs__loading">
      <span class="ui-sr-only" role="status">{{ t('states.loading') }}</span>
      <UiSkeleton width="60%" height="40px" />
      <UiSkeleton width="90%" height="20px" />
      <UiSkeleton height="320px" radius="var(--radius-md)" />
    </div>

    <article v-else class="cs__article">
      <header class="cs__head">
        <p class="cs__meta ui-text-label-md">
          <span v-if="categories.length" class="cs__cat">{{ categories.join(' · ') }}</span>
          <span v-if="statusText" class="cs__status">{{ statusText }}</span>
          <span v-if="period" class="cs__period ui-tabular">{{ period }}</span>
        </p>
        <h1 class="cs__title ui-text-headline-lg">{{ p.title }}</h1>
        <p v-if="p.summary" class="cs__lead ui-text-body-lg">{{ p.summary }}</p>
      </header>

      <img v-if="cover" class="cs__cover" :src="cover" :alt="t('projects.coverAlt', { title: p.title })" width="1120" height="630" decoding="async">

      <div class="cs__grid">
        <aside class="cs__facts" :aria-label="t('caseStudy.facts')">
          <dl class="cs__dl">
            <template v-if="p.role"><dt>{{ t('caseStudy.role') }}</dt><dd>{{ p.role }}</dd></template>
            <template v-if="team.length"><dt>{{ t('caseStudy.team') }}</dt><dd>{{ team.join(', ') }}</dd></template>
            <template v-if="period"><dt>{{ t('caseStudy.period') }}</dt><dd class="ui-tabular">{{ period }}</dd></template>
          </dl>
          <div v-if="links.length" class="cs__links">
            <UiButton v-for="(l, i) in links" :key="l.key" :href="l.href" external :variant="i === 0 ? 'primary' : 'secondary'" size="sm">
              {{ t(`caseStudy.${l.key}`) }}<span class="ui-sr-only"> ({{ t('common.newTab') }})</span>
            </UiButton>
          </div>
          <nav v-if="toc.length" class="cs__toc" :aria-label="t('caseStudy.contents')">
            <p class="cs__h">{{ t('caseStudy.contents') }}</p>
            <ol>
              <li v-for="s in toc" :key="s.key"><RouterLink :to="{ path: route.path, hash: '#' + sectionId(s) }">{{ t(`caseStudy.${s.label}`) }}</RouterLink></li>
            </ol>
          </nav>
        </aside>

        <div class="cs__body">
          <section v-for="s in sections" :id="sectionId(s)" :key="s.key" class="cs__section" :aria-labelledby="sectionId(s) + '-h'">
            <h2 :id="sectionId(s) + '-h'" class="cs__section-h ui-text-headline-sm">{{ t(`caseStudy.${s.label}`) }}</h2>
            <div v-if="s.type === 'html'" class="cs__prose ui-text-body-lg" v-html="s.safe" />
            <ul v-else class="cs__metrics">
              <li v-for="(m, i) in s.metrics" :key="i" class="cs__metric">
                <span class="cs__metric-v ui-text-metric-lg ui-tabular">{{ m.value }}</span>
                <span class="cs__metric-l ui-text-body-sm">{{ m.label }}</span>
              </li>
            </ul>
          </section>

          <section v-if="gallery.length" class="cs__section" aria-labelledby="cs-gallery-h">
            <h2 id="cs-gallery-h" class="cs__section-h ui-text-headline-sm">{{ t('caseStudy.gallery') }}</h2>
            <ul class="cs__gallery">
              <li v-for="(g, i) in gallery" :key="i">
                <img :src="g.url" :alt="g.caption || t('projects.coverAlt', { title: p.title })" loading="lazy" decoding="async">
                <p v-if="g.caption" class="ui-text-body-sm">{{ g.caption }}</p>
              </li>
            </ul>
          </section>

          <section v-if="tech.length" class="cs__section cs__stack" aria-labelledby="cs-stack-h">
            <h2 id="cs-stack-h" class="cs__h">{{ t('caseStudy.builtWith') }}</h2>
            <ul class="cs__chips"><li v-for="x in tech" :key="x.slug || x.name"><UiChip>{{ x.name }}</UiChip></li></ul>
          </section>
        </div>
      </div>

      <nav v-if="p.prev || p.next" class="cs__pn" :aria-label="t('projects.sort')">
        <RouterLink v-if="projectTo(p.prev)" :to="projectTo(p.prev)" class="cs__pn-link"><span class="ui-text-label-sm">← {{ t('caseStudy.previous') }}</span><span class="ui-text-title-sm">{{ p.prev.title }}</span></RouterLink>
        <span v-else />
        <RouterLink v-if="projectTo(p.next)" :to="projectTo(p.next)" class="cs__pn-link cs__pn-link--next"><span class="ui-text-label-sm">{{ t('caseStudy.next') }} →</span><span class="ui-text-title-sm">{{ p.next.title }}</span></RouterLink>
      </nav>

      <section v-if="related.length" class="cs__related" aria-labelledby="cs-rel-h">
        <h2 id="cs-rel-h" class="cs__section-h ui-text-headline-sm">{{ t('caseStudy.related') }}</h2>
        <div class="cs__rel-grid"><ProjectCard v-for="r in related" :key="r.slug" :project="r" /></div>
      </section>
    </article>
  </main>
</template>

<style scoped>
.cs { padding-block: calc(var(--section-y) / 2) var(--section-y); text-align: left; color: var(--color-text-primary); }
.cs__back { display: inline-block; margin-bottom: var(--gutter-lg); color: var(--color-text-secondary); text-decoration: none; font: var(--fw-label-lg) var(--fs-label-lg)/var(--lh-label-lg) var(--font-body); }
.cs__back:hover { color: var(--color-primary); }
.cs__back:focus-visible, .cs a:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; border-radius: var(--radius-sm); }
.cs__loading { display: grid; gap: var(--gutter-md); }
.cs__nf { margin: 0 0 var(--gutter-md); }
.cs__nf-msg { margin: 0 0 var(--gutter-lg); color: var(--color-text-secondary); }

.cs__head { max-width: 760px; }
.cs__meta { display: flex; flex-wrap: wrap; gap: var(--gutter-sm) var(--gutter-md); margin: 0 0 var(--gutter-sm); color: var(--color-text-secondary); }
.cs__cat { color: var(--color-on-primary-soft); }
.cs__status::before, .cs__period::before { content: '·'; margin-right: var(--gutter-md); color: var(--color-muted); }
.cs__title { margin: 0; color: var(--color-text-primary); text-align: left; }
.cs__lead { margin: var(--gutter-md) 0 0; color: var(--color-text-secondary); }
.cs__cover { display: block; width: 100%; height: auto; max-height: 520px; object-fit: cover; margin-top: var(--gutter-xl); border-radius: var(--radius-lg); border: 1px solid var(--color-border); background: var(--color-surface); }

.cs__grid { display: grid; gap: var(--gutter-xl); margin-top: var(--gutter-xl); grid-template-columns: minmax(0, 1fr); }
@media (min-width: 960px) { .cs__grid { grid-template-columns: 260px minmax(0, 1fr); gap: 56px; } .cs__facts { position: sticky; top: 96px; align-self: start; } }
.cs__facts { display: grid; gap: var(--gutter-lg); }
.cs__dl { display: grid; gap: 2px; margin: 0; }
.cs__dl dt { margin-top: var(--gutter-md); font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body); letter-spacing: 0.6px; text-transform: uppercase; color: var(--color-muted); }
.cs__dl dt:first-child { margin-top: 0; }
.cs__dl dd { margin: 0; font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); }
.cs__links { display: flex; flex-wrap: wrap; gap: var(--gutter-sm); }
.cs__h { margin: 0 0 var(--gutter-sm); font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body); letter-spacing: 0.6px; text-transform: uppercase; color: var(--color-muted); }
.cs__toc ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
.cs__toc a { color: var(--color-text-secondary); text-decoration: none; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); }
.cs__toc a:hover { color: var(--color-primary); }

.cs__body { max-width: 720px; }
.cs__section { margin-top: var(--gutter-xl); scroll-margin-top: 96px; }
.cs__section:first-child { margin-top: 0; }
.cs__section-h { margin: 0 0 var(--gutter-md); color: var(--color-text-primary); text-align: left; float: none; text-transform: none; }
.cs__prose { color: var(--color-text-primary); overflow-wrap: anywhere; }
.cs__prose :deep(> :first-child) { margin-top: 0; }
.cs__prose :deep(p), .cs__prose :deep(ul), .cs__prose :deep(ol), .cs__prose :deep(blockquote), .cs__prose :deep(pre) { margin: 0 0 var(--gutter-md); }
.cs__prose :deep(ul), .cs__prose :deep(ol) { padding-left: 1.4em; }
.cs__prose :deep(ul) { list-style: disc; }
.cs__prose :deep(ol) { list-style: decimal; }
.cs__prose :deep(li) { margin-bottom: 6px; }
.cs__prose :deep(h2), .cs__prose :deep(h3), .cs__prose :deep(h4) { margin: var(--gutter-lg) 0 var(--gutter-sm); font: var(--fw-title-md) var(--fs-title-md)/var(--lh-title-md) var(--font-body); color: var(--color-text-primary); text-align: left; float: none; text-transform: none; }
.cs__prose :deep(a) { color: var(--color-primary); text-decoration: underline; text-underline-offset: 2px; }
.cs__prose :deep(blockquote) { padding-left: var(--gutter-md); border-left: 3px solid var(--color-border); color: var(--color-text-secondary); }
.cs__prose :deep(code) { padding: 1px 5px; border-radius: var(--radius-sm); background: var(--color-surface); font-size: 0.9em; }
.cs__prose :deep(pre) { padding: var(--gutter-md); border-radius: var(--radius); background: var(--color-surface); border: 1px solid var(--color-border); overflow-x: auto; }
.cs__prose :deep(pre code) { padding: 0; background: none; }

.cs__metrics { display: grid; gap: var(--gutter-md); margin: 0; padding: 0; list-style: none; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
.cs__metric { display: grid; gap: 4px; padding: var(--card-pad); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }
.cs__metric-v { color: var(--color-primary); }
.cs__metric-l { color: var(--color-text-secondary); }

.cs__gallery { display: grid; gap: var(--gutter-md); margin: 0; padding: 0; list-style: none; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
.cs__gallery img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; height: auto; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-surface); }
.cs__gallery p { margin: 6px 0 0; color: var(--color-text-secondary); }

.cs__stack { padding-top: var(--gutter-lg); border-top: 1px solid var(--color-border); }
.cs__chips { display: flex; flex-wrap: wrap; gap: var(--gutter-sm); margin: 0; padding: 0; list-style: none; }

.cs__pn { display: flex; justify-content: space-between; gap: var(--gutter-md); margin-top: var(--section-y); padding-top: var(--gutter-lg); border-top: 1px solid var(--color-border); }
.cs__pn-link { display: grid; gap: 2px; max-width: 48%; color: var(--color-text-primary); text-decoration: none; }
.cs__pn-link--next { text-align: right; margin-left: auto; }
.cs__pn-link span:first-child { color: var(--color-text-secondary); }
.cs__pn-link:hover span:last-child { color: var(--color-primary); }
.cs__related { margin-top: var(--section-y); }
.cs__rel-grid { display: grid; gap: var(--gutter-lg); grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
@media (max-width: 640px) { .cs { padding-block: var(--gutter-lg) calc(var(--section-y) / 1.5); } .cs__pn { flex-direction: column; } .cs__pn-link { max-width: none; } .cs__pn-link--next { text-align: left; margin-left: 0; } }
</style>
