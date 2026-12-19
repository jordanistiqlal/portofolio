<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import AsyncSection from '@/components/AsyncSection.vue'
import JourneyEntry from '@/components/journey/JourneyEntry.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import { useExperiences } from '@/composables/useApi'
import { sectionId } from '@/config/sections'
import { setSectionHidden } from '@/composables/useSectionVisibility'
import { categoriesOf, DEFAULT_OFF, filterByCategories, sortTimeline } from '@/utils/journey'

const { t } = useI18n()
const { data, status, isEmpty, reload } = useExperiences()

const entries = computed(() => sortTimeline(Array.isArray(data.value) ? data.value : []))
const categories = computed(() => categoriesOf(entries.value, t('journey.others')))

// Checkbox per kategori. Kategori yang baru muncul ikut tercentang, kecuali yang di DEFAULT_OFF ('others').
const selected = ref([])
watch(categories, (now, before = []) => {
  const slugs = now.map((c) => c.slug)
  // Bila semua kategori default-nonaktif (mis. hanya 'others'), tampilkan semuanya: jangan sembunyikan seluruh section.
  const off = slugs.every((x) => DEFAULT_OFF.includes(x)) ? [] : DEFAULT_OFF
  const added = slugs.filter((x) => !before.some((c) => c.slug === x) && !off.includes(x))
  selected.value = [...selected.value.filter((x) => slugs.includes(x)), ...added]
}, { immediate: true })

const shown = computed(() => filterByCategories(entries.value, selected.value))
const showFilter = computed(() => categories.value.length > 1)

// Section yang sudah selesai dimuat tanpa data tidak dirender sama sekali.
const hidden = computed(() => isEmpty.value)
watch(hidden, (v) => setSectionHidden('journey', v), { immediate: true })
onBeforeUnmount(() => setSectionHidden('journey', false))
</script>

<template>
  <section v-if="!hidden" :id="sectionId('journey')" class="journey" aria-labelledby="journey-title">
    <div class="ui-container">
      <div class="journey__head">
        <h2 id="journey-title" class="journey__title">{{ t('sections.journey') }}</h2>
        <fieldset v-if="showFilter" class="journey__filter">
          <legend class="ui-sr-only">{{ t('journey.filterLabel') }}</legend>
          <label v-for="c in categories" :key="c.slug" class="jcheck" :style="c.color ? { '--jc': c.color } : undefined">
            <input v-model="selected" type="checkbox" :value="c.slug" class="jcheck__input">
            <span class="jcheck__box" aria-hidden="true" />
            <span class="jcheck__label">{{ c.label }}</span>
          </label>
        </fieldset>
      </div>

      <AsyncSection :status="status" @retry="reload">
        <template #skeleton>
          <div class="journey__skeleton">
            <UiSkeleton v-for="n in 3" :key="n" height="140px" radius="var(--radius-md)" />
          </div>
        </template>
        <div class="journey__panel">
          <p v-if="!shown.length" class="journey__none" role="status">{{ t('journey.noneSelected') }}</p>
          <template v-else>
            <span class="journey__line" aria-hidden="true" />
            <ol class="journey__list">
              <JourneyEntry
                v-for="(e, i) in shown"
                :key="e.id ?? `${e.type}-${i}`"
                :entry="e"
                :side="i % 2 === 0 ? 'left' : 'right'"
              />
            </ol>
          </template>
        </div>
      </AsyncSection>
    </div>
  </section>
</template>

<style scoped>
.journey { padding-block: var(--section-y); background: var(--color-background); border-bottom: 1px solid var(--color-border); }
.journey__head { display: flex; flex-direction: column; gap: var(--gutter-md); margin-bottom: 48px; }
.journey__title {
  margin: 0; font: var(--fw-headline-md) var(--fs-headline-md)/var(--lh-headline-md) var(--font-display);
  letter-spacing: var(--ls-headline-md); text-transform: uppercase; color: var(--color-text-primary); text-align: left; float: none;
}

/* Filter checkbox: kotak centang memakai bentuk ketupat yang sama dengan node timeline. */
.journey__filter { display: flex; flex-wrap: wrap; gap: var(--gutter-sm) var(--gutter-lg); margin: 0; padding: 0; border: 0; min-width: 0; }
.jcheck { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; --jc: var(--color-primary); }
.jcheck__input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.jcheck__box {
  width: 16px; height: 16px; border-radius: 3px; transform: rotate(45deg); flex: none; margin-inline: 3px;
  border: 2px solid var(--jc); background: transparent; transition: background var(--dur-state) var(--ease-state);
}
.jcheck__input:checked + .jcheck__box { background: var(--jc); }
.jcheck__input:focus-visible + .jcheck__box { outline: 2px solid var(--color-primary); outline-offset: 3px; }
.jcheck__label { font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body); color: var(--color-text-primary); }

.journey__panel { position: relative; }
.journey__none { margin: 0; padding: 32px 0; text-align: center; color: var(--color-text-secondary); font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); }
.journey__list { display: flex; flex-direction: column; gap: var(--gutter-lg); margin: 0; padding: 0; list-style: none; position: relative; }
/* Garis tengah: di tepi kiri pada layar kecil (kolom rel 24px -> pusat 12px), di tengah pada layar lebar. */
.journey__line { position: absolute; top: 12px; bottom: 12px; left: 11.5px; width: 1px; background: var(--color-border); }
.journey__skeleton { display: grid; gap: var(--gutter-lg); }

@media (min-width: 640px) {
  .journey__head { flex-direction: row; align-items: center; justify-content: space-between; }
}
@media (min-width: 768px) {
  .journey__line { left: 50%; }
}
@media (max-width: 767px) { .journey { padding-block: 64px; } }
</style>
