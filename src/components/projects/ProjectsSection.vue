<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import AsyncSection from '@/components/AsyncSection.vue'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import UiSectionTitle from '@/components/ui/UiSectionTitle.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import { useFeaturedProjects } from '@/composables/useApi'
import { useLocale } from '@/composables/useLocale'
import { useProjectList } from '@/composables/useProjectList'
import { setSectionHidden } from '@/composables/useSectionVisibility'
import { useSiteData } from '@/composables/useSiteData'
import { sectionId } from '@/config/sections'
import { CATEGORIES, SORTS, hasActiveFilter, parseProjectQuery, techOptions, toRouteQuery, withFilter } from '@/utils/projects'
import { findTech, normalizeGroups } from '@/utils/skills'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { lang } = useLocale()

const state = computed(() => parseProjectQuery(route.query))
const filtered = computed(() => hasActiveFilter(state.value))

const featured = useFeaturedProjects()
const list = useProjectList(state, lang)
const skills = useSiteData().skills

const featuredItems = computed(() => (Array.isArray(featured.data.value) ? featured.data.value.filter((p) => p?.slug) : []))
const groups = computed(() => normalizeGroups(skills.data.value))
const options = computed(() => {
  const base = techOptions(groups.value)
  const cur = state.value.tech
  // Teknologi dari URL yang tidak ada di daftar tetap muncul di pilihan agar kontrolnya jujur.
  return cur && !base.some((o) => o.slug === cur) ? [{ slug: cur, name: cur }, ...base] : base
})
const techName = computed(() => findTech(groups.value, state.value.tech)?.name || state.value.tech)

// Tanpa filter dan tanpa data sama sekali => seluruh section (dan link navnya) tidak dirender.
const hidden = computed(() => !filtered.value && list.status.value === 'ready' && list.total.value === 0 && featured.status.value !== 'loading' && featured.status.value !== 'idle' && featuredItems.value.length === 0)
watch(hidden, (v) => setSectionHidden('projects', v), { immediate: true })
onBeforeUnmount(() => setSectionHidden('projects', false))

// Mengubah filter = navigasi (URL menyimpan keadaan). Pindah ke halaman 1; tanpa hash agar tidak menggulir.
function apply(patch, { replace = false } = {}) {
  const next = toRouteQuery(withFilter(state.value, patch), route.query)
  router[replace ? 'replace' : 'push']({ path: route.path, query: next, hash: '' })
}
const clearAll = () => apply({ category: '', tech: '', q: '' })

// Pencarian: debounce, dan tidak menambah riwayat browser setiap ketukan.
const search = ref(state.value.q)
let timer = null
watch(search, (v) => {
  clearTimeout(timer)
  timer = setTimeout(() => { if (v.trim() !== state.value.q) apply({ q: v.trim() }, { replace: true }) }, 350)
})
watch(() => state.value.q, (v) => { if (v !== search.value.trim()) search.value = v })
onBeforeUnmount(() => clearTimeout(timer))

async function more() {
  const page = await list.loadMore()
  if (page) router.replace({ path: route.path, query: toRouteQuery({ ...state.value, page }, route.query), hash: '' })
}

const gridCols = computed(() => Math.min(Math.max(featuredItems.value.length, 1), 4))
// Tab jenis: tampilkan jumlahnya dan sembunyikan jenis yang kosong (kecuali yang sedang dipilih, agar kontrolnya tetap jujur).
// Tanpa data jumlah dari API, semua tab ditampilkan seperti biasa.
const categoryTabs = computed(() => {
  const counts = list.categoryCounts.value
  const known = (c) => counts && Number.isFinite(Number(counts[c]))
  const tabs = CATEGORIES
    .filter((c) => !known(c) || Number(counts[c]) > 0 || state.value.category === c)
    .map((c) => ({ value: c, label: t(`projects.category.${c}`), count: known(c) ? Number(counts[c]) : null }))
  return [{ value: '', label: t('journey.all'), count: null }, ...tabs]
})
const sortLabel = (s) => ({ newest: t('projects.sortNewest'), oldest: t('projects.sortOldest'), title: t('projects.sortTitle') })[s]
</script>

<template>
  <section v-if="!hidden" :id="sectionId('projects')" class="projects" aria-labelledby="projects-title">
    <div class="ui-container">
      <UiSectionTitle id="projects-title" :title="t('sections.projects')" :count="list.status.value === 'ready' ? list.total.value : null" class="projects__title" />

      <!-- Featured: hanya saat tidak ada filter, supaya hasil filter tidak tertutup baris ini -->
      <div v-if="!filtered && !(featured.status.value === 'ready' && featuredItems.length === 0)" class="projects__featured">
        <p class="projects__eyebrow">{{ t('sections.featured') }}</p>
        <AsyncSection :status="featured.status.value" @retry="featured.reload">
          <template #skeleton>
            <div class="projects__featured-grid" style="--cols: 3">
              <UiSkeleton v-for="n in 3" :key="n" height="360px" radius="var(--radius-md)" />
            </div>
          </template>
          <div class="projects__featured-grid" :style="{ '--cols': gridCols }">
            <ProjectCard v-for="p in featuredItems" :key="p.slug" :project="p" variant="featured" />
          </div>
        </AsyncSection>
      </div>

      <!-- Filter -->
      <div class="projects__bar">
        <div role="group" :aria-label="t('projects.filterCategory')" class="projects__cats">
          <button
            v-for="c in categoryTabs"
            :key="c.value || 'all'"
            type="button"
            :aria-pressed="String(state.category === c.value)"
            :class="['projects__cat', { 'is-active': state.category === c.value }]"
            @click="apply({ category: c.value })"
          >{{ c.label }}<span v-if="c.count !== null" class="projects__cat-n">{{ c.count }}</span></button>
        </div>

        <div class="projects__controls">
          <label class="projects__field">
            <span class="projects__field-label">{{ t('projects.filterTech') }}</span>
            <select class="projects__select" :value="state.tech" @change="apply({ tech: $event.target.value })">
              <option value="">{{ t('projects.allTechnologies') }}</option>
              <option v-for="o in options" :key="o.slug" :value="o.slug">{{ o.name }}</option>
            </select>
          </label>
          <label class="projects__field">
            <span class="projects__field-label">{{ t('projects.sort') }}</span>
            <select class="projects__select" :value="state.sort" @change="apply({ sort: $event.target.value })">
              <option v-for="s in SORTS" :key="s" :value="s">{{ sortLabel(s) }}</option>
            </select>
          </label>
          <label class="projects__field projects__field--search">
            <span class="projects__field-label">{{ t('projects.searchLabel') }}</span>
            <span class="projects__search">
              <UiIcon name="search" :size="16" class="projects__search-icon" />
              <input v-model="search" type="search" :placeholder="t('projects.searchPlaceholder')" maxlength="80" autocomplete="off">
            </span>
          </label>
        </div>
      </div>

      <p v-if="state.tech" class="projects__active">
        <span>{{ t('projects.activeFilter') }}</span>
        <strong>{{ techName }}</strong>
        <button type="button" class="projects__link" @click="apply({ tech: '' })">{{ t('actions.clear') }}</button>
      </p>

      <!-- Hasil -->
      <p class="ui-sr-only" role="status" aria-live="polite">
        {{ list.status.value === 'ready' ? t('projects.showing', { shown: list.items.value.length, total: list.total.value }) : '' }}
      </p>
      <AsyncSection :status="list.status.value" @retry="list.reload">
        <template #skeleton>
          <div class="projects__grid"><UiSkeleton v-for="n in 6" :key="n" height="300px" radius="var(--radius-md)" /></div>
        </template>
        <div v-if="list.items.value.length" :class="['projects__grid', { 'is-refreshing': list.refreshing.value }]" :aria-busy="list.refreshing.value ? 'true' : 'false'">
          <ProjectCard v-for="p in list.items.value" :key="p.slug" :project="p" />
        </div>
        <div v-else class="projects__empty">
          <p>{{ t('projects.empty') }}</p>
          <button v-if="filtered" type="button" class="projects__btn" @click="clearAll">{{ t('projects.clearFilters') }}</button>
        </div>

        <div v-if="list.canLoadMore.value || list.moreError.value" class="projects__more">
          <p v-if="list.moreError.value" class="projects__more-err" role="alert">{{ t('projects.moreError') }}</p>
          <button type="button" class="projects__btn" :disabled="list.loadingMore.value" :aria-busy="list.loadingMore.value ? 'true' : 'false'" @click="more">
            {{ list.loadingMore.value ? t('states.loading') : list.moreError.value ? t('actions.retry') : t('projects.loadMore') }}
          </button>
        </div>
      </AsyncSection>
    </div>
  </section>
</template>

<style scoped>
.projects { padding-block: var(--section-y); background: var(--color-background); border-bottom: 1px solid var(--color-border); text-align: left; }
.projects__title { margin-bottom: 40px; }
.projects__eyebrow {
  margin: 0 0 var(--gutter-md); text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-secondary);
  font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body);
}
.projects__featured { margin-bottom: 56px; }
.projects__featured-grid, .projects__grid { display: grid; grid-template-columns: 1fr; gap: var(--gutter-lg); align-items: stretch; }
.projects__grid.is-refreshing { opacity: 0.55; transition: opacity var(--dur-state) var(--ease-state); }

.projects__bar {
  display: flex; flex-direction: column; gap: var(--gutter-md); padding-bottom: 24px; margin-bottom: 32px; border-bottom: 1px solid var(--color-border);
}
.projects__cats { display: flex; flex-wrap: wrap; gap: var(--gutter-xs); }
.projects__cat {
  padding: 6px 12px; border-radius: var(--radius-full); border: 1px solid var(--color-border); background: var(--color-surface);
  color: var(--color-text-secondary); cursor: pointer; font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body);
  transition: background-color var(--dur-state) var(--ease-state), color var(--dur-state) var(--ease-state);
}
.projects__cat:hover { color: var(--color-text-primary); }
.projects__cat.is-active { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }
.projects__cat-n { margin-left: 0.4em; font-size: 0.85em; opacity: 0.7; font-variant-numeric: tabular-nums; }
.projects__controls { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--gutter-md); }
.projects__field { display: flex; flex-direction: column; gap: var(--gutter-xs); min-width: 0; }
.projects__field-label { color: var(--color-text-secondary); font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body); letter-spacing: var(--ls-label-sm); }
.projects__select, .projects__search input {
  height: 38px; box-sizing: border-box; padding: 0 12px; border: 1px solid var(--color-border); border-radius: var(--radius);
  background: var(--color-background); color: var(--color-text-primary); font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body);
  margin: 0; max-width: 100%;
}
.projects__search { position: relative; display: flex; align-items: center; }
.projects__search input { width: 224px; padding-left: 36px; }
.projects__search-icon { position: absolute; left: 12px; color: var(--color-muted); pointer-events: none; }
.projects__cat:focus-visible, .projects__select:focus-visible, .projects__search input:focus-visible, .projects__btn:focus-visible, .projects__link:focus-visible {
  outline: 2px solid var(--color-primary); outline-offset: 2px;
}

.projects__active { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); margin: 0 0 24px; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); color: var(--color-text-secondary); }
.projects__active strong { padding: 2px 12px; border-radius: var(--radius-full); background: var(--color-primary-soft); color: var(--color-on-primary-soft); font-weight: 600; }
.projects__link { border: 0; background: none; padding: 0; cursor: pointer; color: var(--color-primary); font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body); }
.projects__link:hover { text-decoration: underline; }

.projects__empty { padding: 48px 16px; text-align: center; border: 1px dashed var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-text-secondary); }
.projects__empty p { margin: 0 0 var(--gutter-md); font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); }
.projects__more { margin-top: 40px; display: flex; flex-direction: column; align-items: center; gap: var(--gutter-sm); }
.projects__more-err { margin: 0; color: var(--color-on-danger-soft); font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); }
.projects__btn {
  padding: 10px 20px; border-radius: var(--radius); border: 1px solid var(--color-border); background: var(--color-background); color: var(--color-text-primary); cursor: pointer;
  font: var(--fw-label-lg) var(--fs-label-lg)/var(--lh-label-lg) var(--font-body); transition: background-color var(--dur-state) var(--ease-state);
}
.projects__btn:hover:not(:disabled) { background: var(--color-surface); border-color: var(--color-muted); }
.projects__btn:disabled { opacity: 0.6; cursor: progress; }

@media (min-width: 768px) {
  .projects__featured-grid, .projects__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 1024px) {
  .projects__featured-grid { grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); }
  .projects__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .projects__bar { flex-direction: row; align-items: center; justify-content: space-between; }
}
@media (max-width: 767px) {
  .projects { padding-block: 64px; }
  .projects__field, .projects__field--search, .projects__search, .projects__search input, .projects__select { width: 100%; }
  /* Target sentuh minimal 44px di layar kecil */
  .projects__cat, .projects__btn, .projects__select, .projects__search input { min-height: 44px; }
  .projects__cat { min-width: 44px; }
  .projects__link { min-height: 44px; padding-inline: var(--gutter-sm); }
}
@media (prefers-reduced-motion: reduce) { .projects__grid.is-refreshing { transition: none; } .projects__cat, .projects__btn { transition: none; } }
</style>
