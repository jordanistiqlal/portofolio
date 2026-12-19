<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import UiIcon from '@/components/ui/UiIcon.vue'
import { useLocale } from '@/composables/useLocale'
import { formatMonthYear } from '@/i18n/format'
import { isExpired, scoreInfo } from '@/utils/certs'
import { safeHttpUrl } from '@/utils/url'

const props = defineProps({ cert: { type: Object, required: true } })
const emit = defineEmits(['preview'])

const { t, te } = useI18n()
const { lang } = useLocale()

const category = computed(() => {
  const c = props.cert.category
  if (!c) return ''
  return te(`certs.category.${c}`) ? t(`certs.category.${c}`) : String(c)
})
const issued = computed(() => formatMonthYear(props.cert.issued_at, lang.value))
const expires = computed(() => formatMonthYear(props.cert.expires_at, lang.value))
const expired = computed(() => isExpired(props.cert))
const score = computed(() => scoreInfo(props.cert))
const verifyUrl = computed(() => safeHttpUrl(props.cert.verify_url))
const hasFile = computed(() => Boolean(safeHttpUrl(props.cert.file_url)))
const line = computed(() => [props.cert.issuer, issued.value].filter(Boolean))
</script>

<template>
  <article class="cert">
    <div class="cert__main">
      <div class="cert__title-row">
        <h3 class="cert__name">{{ cert.name }}</h3>
        <span v-if="category" class="cert__cat">{{ category }}</span>
      </div>
      <p v-if="line.length" class="cert__line">
        <span>{{ cert.issuer }}</span><span v-if="cert.issuer && issued" aria-hidden="true"> · </span><span v-if="issued" class="ui-tabular">{{ issued }}</span>
      </p>
      <p v-if="expires" :class="['cert__exp', { 'is-expired': expired }]">{{ expired ? t('certs.expired', { date: expires }) : t('certs.expires', { date: expires }) }}</p>
      <p v-if="cert.credential_id" class="cert__id">{{ t('certs.credentialId', { id: cert.credential_id }) }}</p>
    </div>

    <div class="cert__side">
      <div v-if="score" class="cert__score">
        <p class="cert__score-text ui-tabular"><span class="ui-sr-only">{{ t('certs.score') }}: </span>{{ score.text }}</p>
        <div class="cert__bar" role="img" :aria-label="t('certs.scoreAria', { percent: score.percent })"><span :style="{ width: score.percent + '%' }" /></div>
      </div>
      <div class="cert__actions">
        <button v-if="hasFile" type="button" class="cert__btn" @click="emit('preview', cert, $event)">{{ t('certs.view') }}<span class="ui-sr-only">: {{ cert.name }}</span></button>
        <a v-if="verifyUrl" :href="verifyUrl" class="cert__verify" target="_blank" rel="noopener noreferrer">
          {{ t('certs.verify') }}<span class="ui-sr-only">: {{ cert.name }} ({{ t('common.newTab') }})</span>
          <UiIcon name="external-link" :size="14" />
        </a>
      </div>
    </div>
  </article>
</template>

<style scoped>
.cert {
  display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--gutter-md); text-align: left;
  padding: 20px; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md);
  transition: border-color var(--dur-state) var(--ease-state), box-shadow var(--dur-state) var(--ease-state);
}
.cert:hover, .cert:focus-within { border-color: var(--color-primary); box-shadow: var(--shadow-md); }
.cert__main { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1 1 220px; }
.cert__title-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); }
.cert__name { margin: 0; font: var(--fw-title-sm) var(--fs-title-sm)/var(--lh-title-sm) var(--font-display); color: var(--color-text-primary); float: none; text-align: left; overflow-wrap: anywhere; }
.cert__cat { padding: 2px 10px; border-radius: var(--radius-full); background: var(--color-primary-soft); color: var(--color-on-primary-soft); font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body); }
.cert__line, .cert__exp, .cert__id { margin: 0; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); color: var(--color-text-secondary); }
.cert__exp.is-expired { color: var(--color-on-danger-soft); }
.cert__side { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--gutter-md); }
.cert__score { text-align: right; }
.cert__score-text { margin: 0; font: var(--fw-title-sm) var(--fs-title-sm)/var(--lh-title-sm) var(--font-display); color: var(--color-text-primary); }
.cert__bar { width: 96px; height: 6px; margin: 4px 0 0 auto; border-radius: var(--radius-full); background: var(--color-border); overflow: hidden; }
.cert__bar span { display: block; height: 100%; background: var(--color-primary); border-radius: var(--radius-full); }
.cert__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); }
.cert__btn {
  padding: 6px 12px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-background); color: var(--color-text-primary); cursor: pointer;
  font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body); transition: border-color var(--dur-state) var(--ease-state), color var(--dur-state) var(--ease-state);
}
.cert__btn:hover { border-color: var(--color-primary); color: var(--color-primary); }
.cert__verify { display: inline-flex; align-items: center; gap: 4px; color: var(--color-primary); text-decoration: none; font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body); }
.cert__verify:hover { text-decoration: underline; }
.cert__btn:focus-visible, .cert__verify:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .cert, .cert__btn { transition: none; } }
</style>
