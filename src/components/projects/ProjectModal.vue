<script setup>
// Case study satu proyek di dalam modal: latar belakang -> pendekatan -> alur -> peran -> hasil -> pelajaran.
// Bagian yang kosong tidak dirender. HTML dari API selalu lewat sanitizeHtml. Data baru diminta saat modal dibuka.
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiChip from '@/components/ui/UiChip.vue'
import UiErrorState from '@/components/ui/UiErrorState.vue'
import UiModal from '@/components/ui/UiModal.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import { useLocale } from '@/composables/useLocale'
import { useProjectModal } from '@/composables/useProjectModal'
import { useResource } from '@/composables/useResource'
import { api } from '@/services'
import { caseStudySections, galleryItems, projectLinks, sanitizeHtml } from '@/utils/caseStudy'
import { projectYears } from '@/utils/projects'
import { safeHttpUrl } from '@/utils/url'

const { t, te } = useI18n()
const { lang } = useLocale()
const { slug, to, close } = useProjectModal()

const res = useResource((o) => (slug.value ? api.getProject(slug.value, o) : Promise.resolve({ data: null, meta: null })), { lang, immediate: false })
watch(slug, (v) => { if (v) res.reload() }, { immediate: true })

// Data proyek sebelumnya masih tersimpan saat berpindah proyek; hanya tampilkan yang cocok dengan slug sekarang.
const p = computed(() => (res.data.value?.slug === slug.value ? res.data.value : null))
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
const title = computed(() => p.value?.title || t('sections.projects'))
const sectionId = (s) => `cs-${s.key}`

// Pindah ke proyek lain (sebelumnya/berikutnya/terkait): isi modal diganti, jadi gulir kembali ke atas.
const root = ref(null)
watch(slug, async () => {
  await nextTick()
  root.value?.closest('.ui-modal__body')?.scrollTo({ top: 0 })
})
</script>

<template>
  <UiModal :open="Boolean(slug)" wide :title="title" :close-label="t('actions.close')" title-id="project-modal-title" @close="close">
    <div ref="root" class="cs">
      <template v-if="notFound">
        <p class="cs__nf-title">{{ t('states.notFoundTitle') }}</p>
        <p class="cs__nf-msg">{{ t('states.notFoundMessage') }}</p>
      </template>

      <UiErrorState v-else-if="res.isError.value" :title="t('states.errorTitle')" :message="t('states.errorMessage')" :retry-label="t('actions.retry')" @retry="res.reload" />

      <div v-else-if="!p" :aria-busy="true" class="cs__loading">
        <span class="ui-sr-only" role="status">{{ t('states.loading') }}</span>
        <UiSkeleton width="90%" height="20px" />
        <UiSkeleton height="240px" radius="var(--radius-md)" />
      </div>

      <article v-else class="cs__article">
        <p class="cs__meta ui-text-label-md">
          <span v-if="categories.length" class="cs__cat">{{ categories.join(' · ') }}</span>
          <span v-if="statusText" class="cs__status">{{ statusText }}</span>
          <span v-if="period" class="cs__period ui-tabular">{{ period }}</span>
        </p>
        <p v-if="p.summary" class="cs__lead ui-text-body-lg">{{ p.summary }}</p>

        <img v-if="cover" class="cs__cover" :src="cover" :alt="t('projects.coverAlt', { title: p.title })" width="1120" height="630" decoding="async">

        <div class="cs__facts">
          <dl class="cs__dl">
            <template v-if="p.role"><div><dt>{{ t('caseStudy.role') }}</dt><dd>{{ p.role }}</dd></div></template>
            <template v-if="team.length"><div><dt>{{ t('caseStudy.team') }}</dt><dd>{{ team.join(', ') }}</dd></div></template>
            <template v-if="period"><div><dt>{{ t('caseStudy.period') }}</dt><dd class="ui-tabular">{{ period }}</dd></div></template>
          </dl>
          <div v-if="links.length" class="cs__links">
            <UiButton v-for="(l, i) in links" :key="l.key" :href="l.href" external :variant="i === 0 ? 'primary' : 'secondary'" size="sm">
              {{ t(`caseStudy.${l.key}`) }}<span class="ui-sr-only"> ({{ t('common.newTab') }})</span>
            </UiButton>
          </div>
        </div>

        <section v-for="s in sections" :key="s.key" class="cs__section" :aria-labelledby="sectionId(s) + '-h'">
          <h4 :id="sectionId(s) + '-h'" class="cs__section-h">{{ t(`caseStudy.${s.label}`) }}</h4>
          <div v-if="s.type === 'html'" class="cs__prose ui-text-body-lg" v-html="s.safe" />
          <ul v-else class="cs__metrics">
            <li v-for="(m, i) in s.metrics" :key="i" class="cs__metric">
              <span class="cs__metric-v ui-text-metric-lg ui-tabular">{{ m.value }}</span>
              <span class="cs__metric-l ui-text-body-sm">{{ m.label }}</span>
            </li>
          </ul>
        </section>

        <section v-if="gallery.length" class="cs__section" aria-labelledby="cs-gallery-h">
          <h4 id="cs-gallery-h" class="cs__section-h">{{ t('caseStudy.gallery') }}</h4>
          <ul class="cs__gallery">
            <li v-for="(g, i) in gallery" :key="i">
              <img :src="g.url" :alt="g.caption || t('projects.coverAlt', { title: p.title })" loading="lazy" decoding="async">
              <p v-if="g.caption" class="ui-text-body-sm">{{ g.caption }}</p>
            </li>
          </ul>
        </section>

        <section v-if="tech.length" class="cs__section cs__stack" aria-labelledby="cs-stack-h">
          <h4 id="cs-stack-h" class="cs__h">{{ t('caseStudy.builtWith') }}</h4>
          <ul class="cs__chips"><li v-for="x in tech" :key="x.slug || x.name"><UiChip>{{ x.name }}</UiChip></li></ul>
        </section>

        <nav v-if="p.prev?.slug || p.next?.slug" class="cs__pn" :aria-label="t('caseStudy.related')">
          <RouterLink v-if="p.prev?.slug" :to="to(p.prev.slug)" class="cs__pn-link"><span class="ui-text-label-sm">← {{ t('caseStudy.previous') }}</span><span class="ui-text-title-sm">{{ p.prev.title }}</span></RouterLink>
          <span v-else />
          <RouterLink v-if="p.next?.slug" :to="to(p.next.slug)" class="cs__pn-link cs__pn-link--next"><span class="ui-text-label-sm">{{ t('caseStudy.next') }} →</span><span class="ui-text-title-sm">{{ p.next.title }}</span></RouterLink>
        </nav>

        <section v-if="related.length" class="cs__section" aria-labelledby="cs-rel-h">
          <h4 id="cs-rel-h" class="cs__section-h">{{ t('caseStudy.related') }}</h4>
          <div class="cs__rel-grid"><ProjectCard v-for="r in related" :key="r.slug" :project="r" /></div>
        </section>
      </article>
    </div>
  </UiModal>
</template>

<style scoped>
.cs { color: var(--color-text-primary); text-align: left; }
.cs a:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; border-radius: var(--radius-sm); }
.cs__loading { display: grid; gap: var(--gutter-md); }
.cs__nf-title { margin: 0 0 var(--gutter-sm); font: var(--fw-title-md) var(--fs-title-md)/var(--lh-title-md) var(--font-display); }
.cs__nf-msg { margin: 0; color: var(--color-text-secondary); }

.cs__meta { display: flex; flex-wrap: wrap; gap: var(--gutter-xs) var(--gutter-sm); margin: 0; color: var(--color-text-secondary); }
.cs__cat { color: var(--color-on-primary-soft); }
.cs__status::before, .cs__period::before { content: '·'; margin-right: var(--gutter-sm); color: var(--color-muted); }
.cs__lead { margin: var(--gutter-sm) 0 0; color: var(--color-text-secondary); }
.cs__cover { display: block; width: 100%; height: auto; aspect-ratio: 16 / 7; max-height: 240px; object-fit: cover; margin-top: var(--gutter-md); border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-surface); }

.cs__facts { display: grid; gap: var(--gutter-md); margin-top: var(--gutter-lg); padding: var(--gutter-md); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }
.cs__dl { display: flex; flex-wrap: wrap; gap: var(--gutter-md) var(--gutter-xl); margin: 0; }
.cs__dl dt { font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body); letter-spacing: 0.6px; text-transform: uppercase; color: var(--color-muted); }
.cs__dl dd { margin: 2px 0 0; font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); }
.cs__links { display: flex; flex-wrap: wrap; gap: var(--gutter-sm); }
.cs__h { margin: 0 0 var(--gutter-sm); font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body); letter-spacing: 0.6px; text-transform: uppercase; color: var(--color-muted); float: none; text-align: left; }

.cs__section { margin-top: var(--gutter-xl); }
.cs__section-h { margin: 0 0 var(--gutter-sm); font: var(--fw-title-md) var(--fs-title-md)/var(--lh-title-md) var(--font-display); color: var(--color-text-primary); text-align: left; float: none; text-transform: none; }
.cs__prose { color: var(--color-text-primary); overflow-wrap: anywhere; }
.cs__prose :deep(> :first-child) { margin-top: 0; }
.cs__prose :deep(p), .cs__prose :deep(ul), .cs__prose :deep(ol), .cs__prose :deep(blockquote), .cs__prose :deep(pre) { margin: 0 0 var(--gutter-md); }
.cs__prose :deep(ul), .cs__prose :deep(ol) { padding-left: 1.4em; }
.cs__prose :deep(ul) { list-style: disc; }
.cs__prose :deep(ol) { list-style: decimal; }
.cs__prose :deep(li) { margin-bottom: 6px; }
.cs__prose :deep(h2), .cs__prose :deep(h3), .cs__prose :deep(h4) { margin: var(--gutter-lg) 0 var(--gutter-sm); font: 600 var(--fs-title-sm)/var(--lh-title-sm) var(--font-body); color: var(--color-text-primary); text-align: left; float: none; text-transform: none; }
.cs__prose :deep(a) { color: var(--color-primary); text-decoration: underline; text-underline-offset: 2px; }
.cs__prose :deep(blockquote) { padding-left: var(--gutter-md); border-left: 3px solid var(--color-border); color: var(--color-text-secondary); }
.cs__prose :deep(code) { padding: 1px 5px; border-radius: var(--radius-sm); background: var(--color-surface); font-size: 0.9em; }
.cs__prose :deep(pre) { padding: var(--gutter-md); border-radius: var(--radius); background: var(--color-surface); border: 1px solid var(--color-border); overflow-x: auto; }
.cs__prose :deep(pre code) { padding: 0; background: none; }
.cs__prose :deep(img) { max-width: 100%; height: auto; }

.cs__metrics { display: grid; gap: var(--gutter-md); margin: 0; padding: 0; list-style: none; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
.cs__metric { display: grid; gap: 4px; padding: var(--card-pad); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }
.cs__metric-v { color: var(--color-primary); }
.cs__metric-l { color: var(--color-text-secondary); }

.cs__gallery { display: grid; gap: var(--gutter-md); margin: 0; padding: 0; list-style: none; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
.cs__gallery img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; height: auto; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-surface); }
.cs__gallery p { margin: 6px 0 0; color: var(--color-text-secondary); }

.cs__stack { padding-top: var(--gutter-lg); border-top: 1px solid var(--color-border); }
.cs__chips { display: flex; flex-wrap: wrap; gap: var(--gutter-sm); margin: 0; padding: 0; list-style: none; }

.cs__pn { display: flex; justify-content: space-between; gap: var(--gutter-md); margin-top: var(--gutter-xl); padding-top: var(--gutter-lg); border-top: 1px solid var(--color-border); }
.cs__pn-link { display: grid; gap: 2px; max-width: 48%; color: var(--color-text-primary); text-decoration: none; }
.cs__pn-link--next { text-align: right; margin-left: auto; }
.cs__pn-link span:first-child { color: var(--color-text-secondary); }
.cs__pn-link:hover span:last-child { color: var(--color-primary); }
.cs__rel-grid { display: grid; gap: var(--gutter-lg); grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }
@media (max-width: 640px) { .cs__pn { flex-direction: column; } .cs__pn-link { max-width: none; } .cs__pn-link--next { text-align: left; margin-left: 0; } }
</style>
