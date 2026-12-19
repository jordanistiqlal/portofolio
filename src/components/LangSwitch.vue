<script setup>
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { LANGS } from '@/i18n/paths'

const { t } = useI18n()
const { lang, alternate, switchTo } = useLocale()
</script>

<template>
  <div class="lang-switch" role="group" :aria-label="t('lang.label')">
    <!-- Tautan sungguhan (bisa dibuka tanpa JS dan dibaca crawler); klik ditangani router -->
    <a
      v-for="l in LANGS"
      :key="l"
      :href="$router.resolve(alternate(l)).href"
      :hreflang="l"
      :lang="l"
      :aria-label="t(`lang.${l}`)"
      :aria-current="l === lang ? 'true' : undefined"
      :class="['lang-switch__item', { 'is-active': l === lang }]"
      @click.prevent="switchTo(l)"
    >{{ l.toUpperCase() }}</a>
  </div>
</template>

<style scoped>
.lang-switch {
  display: inline-flex; align-items: center; gap: var(--gutter-xs); padding: 3px;
  border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border);
}
.lang-switch__item {
  padding: 4px 10px; border-radius: var(--radius-full); text-decoration: none; cursor: pointer;
  color: var(--color-text-secondary);
  font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body);
  transition: background-color var(--dur-state) var(--ease-state), color var(--dur-state) var(--ease-state);
}
@media (max-width: 767.98px) {
  .lang-switch__item { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; }
}
.lang-switch__item:hover { color: var(--color-text-primary); }
.lang-switch__item.is-active {
  background: var(--color-background); color: var(--color-text-primary);
  box-shadow: 0 0 0 1px var(--color-border);
}
.lang-switch__item:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
</style>
