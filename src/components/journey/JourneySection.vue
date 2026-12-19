<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import AsyncSection from '@/components/AsyncSection.vue'
import JourneyEntry from '@/components/journey/JourneyEntry.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import { useExperiences } from '@/composables/useApi'
import { sectionId } from '@/config/sections'
import { setSectionHidden } from '@/composables/useSectionVisibility'
import { categoriesOf, filterByCategories, groupCategories, sortTimeline } from '@/utils/journey'

const { t } = useI18n()
const { data, status, isEmpty, reload } = useExperiences()

const entries = computed(() => sortTimeline(Array.isArray(data.value) ? data.value : []))
const categories = computed(() => categoriesOf(entries.value, t('journey.others')))

// Kategori yang tercentang di awal (atur di admin) jadi checkbox utama. Sisanya dikelompokkan di bawah "Lainnya" sebagai sub.
const groups = computed(() => groupCategories(categories.value))
const selected = ref([])
watch(categories, (now, before = []) => {
  const slugs = now.map((c) => c.slug)
  const on = groupCategories(now).defaults
  const added = slugs.filter((x) => !before.some((c) => c.slug === x) && on.includes(x))
  selected.value = [...selected.value.filter((x) => slugs.includes(x)), ...added]
}, { immediate: true })

// "Lainnya": tombol dropdown berisi daftar checkbox vertikal. Menutup lewat klik di luar atau Esc.
const extraOn = computed(() => groups.value.extra.filter((c) => selected.value.includes(c.slug)))
const menuOpen = ref(false)
const filtersEl = ref(null)
const menuBtn = ref(null)
const onDocClick = (e) => { if (menuOpen.value && !filtersEl.value?.contains(e.target)) menuOpen.value = false }
const onKey = (e) => {
  if (e.key !== 'Escape' || !menuOpen.value) return
  menuOpen.value = false
  menuBtn.value?.focus()
}
onMounted(() => { document.addEventListener('click', onDocClick); document.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { document.removeEventListener('click', onDocClick); document.removeEventListener('keydown', onKey) })
const subLabel = (c) => (c.slug === 'others' ? t('journey.general') : c.label)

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
        <div v-if="showFilter" ref="filtersEl" class="journey__filters">
          <fieldset class="journey__filter">
            <legend class="ui-sr-only">{{ t('journey.filterLabel') }}</legend>
            <label v-for="c in groups.main" :key="c.slug" class="jcheck" :style="c.color ? { '--jc': c.color } : undefined">
              <input v-model="selected" type="checkbox" :value="c.slug" class="jcheck__input">
              <span class="jcheck__box" aria-hidden="true" />
              <span class="jcheck__label">{{ c.label }}</span>
            </label>
            <button v-if="groups.grouped" ref="menuBtn" type="button" class="jmenu__btn" :aria-expanded="String(menuOpen)" aria-controls="journey-more" @click="menuOpen = !menuOpen">
              <span>{{ t('journey.others') }}</span>
              <span v-if="extraOn.length" class="jmenu__count ui-tabular">{{ extraOn.length }}<span class="ui-sr-only"> {{ t('journey.selected') }}</span></span>
              <svg class="jmenu__chev" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" /></svg>
            </button>
          </fieldset>
          <fieldset v-if="groups.grouped && menuOpen" id="journey-more" class="jmenu__panel">
            <legend class="ui-sr-only">{{ t('journey.others') }}</legend>
            <label v-for="c in groups.extra" :key="c.slug" class="jcheck" :style="c.color ? { '--jc': c.color } : undefined">
              <input v-model="selected" type="checkbox" :value="c.slug" class="jcheck__input">
              <span class="jcheck__box" aria-hidden="true" />
              <span class="jcheck__label">{{ subLabel(c) }}</span>
            </label>
          </fieldset>
        </div>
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
.journey__filters { position: relative; display: flex; flex-direction: column; gap: var(--gutter-sm); min-width: 0; }
.journey__filter { display: flex; flex-wrap: wrap; gap: var(--gutter-sm) var(--gutter-lg); margin: 0; padding: 0; border: 0; min-width: 0; }
.jcheck { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; --jc: var(--color-primary); }
.jcheck__input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.jcheck__box {
  width: 16px; height: 16px; border-radius: 3px; transform: rotate(45deg); flex: none; margin-inline: 3px;
  border: 2px solid var(--jc); background: transparent; transition: background var(--dur-state) var(--ease-state);
}
.jcheck__input:checked + .jcheck__box { background: var(--jc); }
.journey__filters .jcheck { min-height: 24px; }

/* "Lainnya": dropdown. Panel melayang di bawah filter sehingga tinggi header tetap dan timeline tidak bergeser. */
.jmenu__btn {
  display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; cursor: pointer; border-radius: var(--radius-full);
  border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-primary);
  font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body);
}
.jmenu__btn:hover { border-color: var(--color-muted); }
.jmenu__btn:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.jmenu__btn[aria-expanded='true'] .jmenu__chev { transform: rotate(180deg); }
.jmenu__chev { transition: transform var(--dur-state) var(--ease-state); }
.jmenu__count {
  min-width: 18px; padding: 0 5px; border-radius: var(--radius-full); text-align: center;
  background: var(--color-primary); color: var(--color-on-primary); font: var(--fw-label-sm) var(--fs-label-sm)/18px var(--font-body);
}
.jmenu__panel {
  position: absolute; top: calc(100% + 6px); left: 0; z-index: 5; display: flex; flex-direction: column; gap: 6px; min-width: 200px; margin: 0; padding: 12px 14px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); box-shadow: var(--shadow-md);
}
.jcheck__input:focus-visible + .jcheck__box { outline: 2px solid var(--color-primary); outline-offset: 3px; }
.jcheck__label { font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body); color: var(--color-text-primary); }

.journey__panel { position: relative; }
.journey__none { margin: 0; padding: 32px 0; text-align: center; color: var(--color-text-secondary); font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); }
.journey__list { display: flex; flex-direction: column; gap: var(--gutter-lg); margin: 0; padding: 0; list-style: none; position: relative; }
/* Garis tengah: di tepi kiri pada layar kecil (kolom rel 24px -> pusat 12px), di tengah pada layar lebar. */
.journey__line { position: absolute; top: 12px; bottom: 12px; left: 11.5px; width: 1px; background: var(--color-border); }
.journey__skeleton { display: grid; gap: var(--gutter-lg); }

@media (min-width: 640px) {
  .journey__head { flex-direction: row; align-items: flex-start; justify-content: space-between; }
  .journey__filters { align-items: flex-end; }
  .journey__filter { justify-content: flex-end; }
  .jmenu__panel { left: auto; right: 0; }
}
@media (min-width: 768px) {
  .journey__line { left: 50%; }
}
@media (max-width: 767px) { .journey { padding-block: 64px; } }
@media (prefers-reduced-motion: reduce) { .jmenu__chev { transition: none; } }
</style>
