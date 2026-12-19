<script setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import AsyncSection from '@/components/AsyncSection.vue'
import UiChip from '@/components/ui/UiChip.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import UiSectionTitle from '@/components/ui/UiSectionTitle.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import { useSiteData } from '@/composables/useSiteData'
import { setSectionHidden } from '@/composables/useSectionVisibility'
import { sectionId } from '@/config/sections'
import { activeTech, categoryIcon, findTech, isFilterable, nextTechQuery, normalizeGroups } from '@/utils/skills'

const { t, te } = useI18n()
const route = useRoute()
const router = useRouter()
const { data, status, reload } = useSiteData().skills

const groups = computed(() => normalizeGroups(data.value))
const hidden = computed(() => status.value === 'ready' && groups.value.length === 0)
watch(hidden, (v) => setSectionHidden('skills', v), { immediate: true })
onBeforeUnmount(() => setSectionHidden('skills', false))

// API mengirim kategori sebagai enum (backend, ai_ml, ...); label dari locale, nilai tak dikenal tampil apa adanya.
const catLabel = (c) => (te(`skills.category.${c}`) ? t(`skills.category.${c}`) : c)

const selected = computed(() => activeTech(route.query))
const selectedTech = computed(() => (selected.value ? findTech(groups.value, selected.value) : null))

// Klik chip: simpan filter di URL (?tech=slug, bisa dibagikan) lalu bawa pengunjung ke Projects.
// Klik chip yang sedang aktif = hapus filter dan tetap di tempat.
function pick(tech) {
  const clearing = selected.value === tech.slug
  router.push({
    path: route.path,
    query: nextTechQuery(route.query, tech.slug),
    hash: clearing ? route.hash : `#${sectionId('projects')}`,
  })
}
function clear() {
  router.push({ path: route.path, query: nextTechQuery(route.query, selected.value), hash: route.hash })
}
</script>

<template>
  <section v-if="!hidden" :id="sectionId('skills')" class="skills" aria-labelledby="skills-title">
    <div class="ui-container">
      <UiSectionTitle id="skills-title" :title="t('sections.skills')" :subtitle="t('sections.skillsHint')" class="skills__title" />

      <p v-if="selected" class="skills__active" role="status">
        <span>{{ t('skills.filtering') }}</span>
        <strong>{{ selectedTech ? selectedTech.name : selected }}</strong>
        <button type="button" class="skills__clear" @click="clear">
          <UiIcon name="x" :size="14" />
          <span>{{ t('skills.clear') }}</span>
        </button>
      </p>

      <AsyncSection :status="status" @retry="reload">
        <template #skeleton>
          <div class="skills__grid">
            <UiSkeleton v-for="n in 3" :key="n" height="150px" radius="var(--radius-md)" />
          </div>
        </template>
        <div class="skills__grid">
          <article v-for="g in groups" :key="g.category" class="skills__card">
            <header class="skills__head">
              <span class="skills__icon"><UiIcon :name="categoryIcon(g.category)" :size="16" /></span>
              <h3 class="skills__cat">{{ catLabel(g.category) }}</h3>
            </header>
            <ul class="skills__chips">
              <li v-for="tech in g.technologies" :key="tech.slug">
                <UiChip
                  v-if="isFilterable(tech)"
                  interactive
                  :selected="selected === tech.slug"
                  :count="tech.count"
                  :title="tech.count !== null ? t('skills.projectCount', tech.count) : undefined"
                  @click="pick(tech)"
                >{{ tech.name }}</UiChip>
                <UiChip v-else>{{ tech.name }}</UiChip>
              </li>
            </ul>
          </article>
        </div>
      </AsyncSection>
    </div>
  </section>
</template>

<style scoped>
.skills { padding-block: var(--section-y); background: var(--color-surface); border-bottom: 1px solid var(--color-border); text-align: left; }
.skills__title { margin-bottom: 40px; }
.skills__grid { display: grid; grid-template-columns: 1fr; gap: var(--gutter-lg); align-items: stretch; }
.skills__card {
  display: flex; flex-direction: column; gap: var(--gutter-md); background: var(--color-background); border: 1px solid var(--color-border);
  border-radius: var(--radius-md); padding: var(--card-pad); transition: box-shadow var(--dur-state) var(--ease-state);
}
.skills__card:hover { box-shadow: var(--shadow-md); }
.skills__head { display: flex; align-items: center; gap: var(--gutter-sm); }
.skills__icon {
  width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; border-radius: var(--radius-sm);
  background: var(--color-primary-soft); border: 1px solid var(--color-border); color: var(--color-primary);
}
.skills__cat { margin: 0; font: var(--fw-title-sm) var(--fs-title-sm)/var(--lh-title-sm) var(--font-display); color: var(--color-text-primary); }
.skills__chips { display: flex; flex-wrap: wrap; gap: var(--gutter-sm); margin: 0; padding: 0; list-style: none; }
.skills__chips li { margin: 0; padding: 0; }
.skills__chips :deep(span.ui-chip) { padding-block: 6px; }

.skills__active {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); margin: -16px 0 var(--gutter-lg); padding: 10px 14px;
  border-radius: var(--radius); background: var(--color-primary-soft); color: var(--color-on-primary-soft);
  font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body);
}
.skills__clear {
  display: inline-flex; align-items: center; gap: 4px; margin-left: auto; padding: 4px 10px; border-radius: var(--radius-full);
  border: 1px solid var(--color-primary); background: var(--color-background); color: var(--color-on-primary-soft); cursor: pointer;
  font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body);
}
.skills__clear:hover { background: var(--color-primary); color: var(--color-on-primary); }
.skills__clear:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }

@media (min-width: 768px) { .skills__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 1024px) { .skills__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 767px) { .skills { padding-block: 64px; } }
@media (prefers-reduced-motion: reduce) { .skills__card { transition: none; } }
</style>
