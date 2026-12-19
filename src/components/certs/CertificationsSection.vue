<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import AsyncSection from '@/components/AsyncSection.vue'
import CertCard from '@/components/certs/CertCard.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import UiLevelBar from '@/components/ui/UiLevelBar.vue'
import UiModal from '@/components/ui/UiModal.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import { useCertifications, useLanguages } from '@/composables/useApi'
import { useLocale } from '@/composables/useLocale'
import { setSectionHidden } from '@/composables/useSectionVisibility'
import { sectionId } from '@/config/sections'
import { formatMonthYear } from '@/i18n/format'
import { fileKind, languageScore, scoreInfo } from '@/utils/certs'
import { safeHttpUrl } from '@/utils/url'

const { t, te } = useI18n()
const { lang } = useLocale()
const languages = useLanguages()
const certs = useCertifications()

const langItems = computed(() => (Array.isArray(languages.data.value) ? languages.data.value.filter((l) => l?.name) : []))
const certItems = computed(() => (Array.isArray(certs.data.value) ? certs.data.value.filter((c) => c?.name) : []))
const langEmpty = computed(() => languages.status.value === 'ready' && langItems.value.length === 0)
const certEmpty = computed(() => certs.status.value === 'ready' && certItems.value.length === 0)
const hidden = computed(() => langEmpty.value && certEmpty.value)
watch(hidden, (v) => setSectionHidden('certifications', v), { immediate: true })
onBeforeUnmount(() => setSectionHidden('certifications', false))

const levelText = (l) => {
  const parts = []
  if (l.level) parts.push(te(`certs.level.${l.level}`) ? t(`certs.level.${l.level}`) : String(l.level))
  if (l.cefr) parts.push(t('languages.cefr', { cefr: l.cefr }))
  return parts.join(', ')
}

// Preview sertifikat
const active = ref(null)
const open = ref(false)
function preview(cert) { active.value = cert; open.value = true }
const fileUrl = computed(() => safeHttpUrl(active.value?.file_url))
const kind = computed(() => (fileUrl.value ? fileKind(fileUrl.value) : 'other'))
const activeScore = computed(() => (active.value ? scoreInfo(active.value) : null))
const activeMeta = computed(() => {
  const c = active.value
  if (!c) return ''
  return [c.issuer, formatMonthYear(c.issued_at, lang.value), activeScore.value && `${t('certs.score')}: ${activeScore.value.text}`].filter(Boolean).join(' · ')
})
</script>

<template>
  <section v-if="!hidden" :id="sectionId('certifications')" class="certs" :aria-label="t('nav.certifications')">
    <div class="ui-container">
      <div :class="['certs__grid', { 'is-single': langEmpty || certEmpty }]">
        <div v-if="!langEmpty" class="certs__col certs__col--lang">
          <h2 class="certs__title">{{ t('sections.languages') }}</h2>
          <AsyncSection :status="languages.status.value" @retry="languages.reload">
            <template #skeleton><UiSkeleton height="220px" radius="var(--radius-md)" /></template>
            <ul class="certs__langs">
              <li v-for="l in langItems" :key="l.code || l.name" class="lang">
                <div class="lang__row">
                  <span class="lang__name">{{ l.name }}</span>
                  <span v-if="levelText(l) || languageScore(l) !== null" class="lang__level">
                    {{ levelText(l) }}<template v-if="levelText(l) && languageScore(l) !== null"> · </template><strong v-if="languageScore(l) !== null" class="ui-tabular">{{ languageScore(l) }}/5</strong>
                  </span>
                </div>
                <UiLevelBar v-if="languageScore(l) !== null" :value="languageScore(l)" :label="t('languages.proficiency', { name: l.name, n: languageScore(l) })" />
              </li>
            </ul>
          </AsyncSection>
        </div>

        <div v-if="!certEmpty" class="certs__col certs__col--cert">
          <h2 class="certs__title">{{ t('sections.certifications') }}</h2>
          <AsyncSection :status="certs.status.value" @retry="certs.reload">
            <template #skeleton>
              <div class="certs__list"><UiSkeleton v-for="n in 3" :key="n" height="92px" radius="var(--radius-md)" /></div>
            </template>
            <div class="certs__list">
              <CertCard v-for="c in certItems" :key="c.id ?? c.name" :cert="c" @preview="preview" />
            </div>
          </AsyncSection>
        </div>
      </div>
    </div>

    <!-- Iframe PDF sengaja tidak masuk urutan Tab: penampil PDF menangkap tombol keyboard sehingga Esc tidak lagi menutup modal. -->
    <UiModal :open="open" :title="active?.name || t('certs.previewTitle')" :close-label="t('certs.closePreview')" title-id="cert-preview-title" @close="open = false">
      <p v-if="activeMeta" class="certs__meta">{{ activeMeta }}</p>
      <div v-if="fileUrl" class="certs__file">
        <img v-if="kind === 'image'" :src="fileUrl" :alt="t('certs.imageAlt', { name: active.name })" class="certs__img">
        <iframe v-else-if="kind === 'pdf'" :src="fileUrl" :title="t('certs.pdfTitle', { name: active.name })" class="certs__pdf" tabindex="-1" referrerpolicy="no-referrer" />
        <p v-else class="certs__noinline"><UiIcon name="file-text" :size="20" /> {{ t('certs.noInline') }}</p>
      </div>
      <template #footer>
        <a v-if="fileUrl" :href="fileUrl" class="certs__open" target="_blank" rel="noopener noreferrer">
          {{ t('certs.openFile') }} <UiIcon name="external-link" :size="14" />
        </a>
      </template>
    </UiModal>
  </section>
</template>

<style scoped>
.certs { padding-block: var(--section-y); background: var(--color-background); border-bottom: 1px solid var(--color-border); text-align: left; }
.certs__grid { display: grid; grid-template-columns: 1fr; gap: var(--gutter-xl); align-items: start; }
.certs__title {
  margin: 0 0 32px; font: var(--fw-headline-md) var(--fs-headline-md)/var(--lh-headline-md) var(--font-display); letter-spacing: var(--ls-headline-md);
  text-transform: uppercase; color: var(--color-text-primary); text-align: left; float: none;
}
.certs__langs { margin: 0; padding: 0; list-style: none; border: 1px solid var(--color-border); border-radius: var(--radius-md); }
.lang { display: flex; flex-direction: column; gap: var(--gutter-sm); padding: var(--card-pad); margin: 0; }
.lang + .lang { border-top: 1px solid var(--color-border); }
.lang__row { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-sm); flex-wrap: wrap; }
.lang__name { font: var(--fw-title-sm) var(--fs-title-sm)/var(--lh-title-sm) var(--font-display); color: var(--color-text-primary); }
.lang__level { font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); color: var(--color-text-secondary); }
.lang__level strong { color: var(--color-text-primary); font-weight: 500; }
.certs__list { display: flex; flex-direction: column; gap: var(--gutter-md); }

.certs__meta { margin: 0 0 var(--gutter-md); font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); color: var(--color-text-secondary); }
.certs__file { border: 1px solid var(--color-border); border-radius: var(--radius); background: var(--color-surface); overflow: hidden; }
.certs__img { display: block; max-width: 100%; max-height: 65vh; margin: 0 auto; object-fit: contain; }
.certs__pdf { display: block; width: 100%; height: 65vh; border: 0; background: #fff; }
.certs__noinline { display: flex; align-items: center; gap: var(--gutter-sm); margin: 0; padding: 32px 24px; color: var(--color-text-secondary); font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); }
.certs__open { display: inline-flex; align-items: center; gap: 6px; color: var(--color-primary); text-decoration: none; font: var(--fw-label-lg) var(--fs-label-lg)/var(--lh-label-lg) var(--font-body); }
.certs__open:hover { text-decoration: underline; }
.certs__open:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }

@media (min-width: 1024px) {
  .certs__grid { grid-template-columns: repeat(12, minmax(0, 1fr)); }
  .certs__col--lang { grid-column: span 5; }
  .certs__col--cert { grid-column: span 7; }
  .certs__grid.is-single .certs__col { grid-column: 1 / -1; max-width: 760px; }
}
@media (max-width: 767px) { .certs { padding-block: 64px; } }
</style>
