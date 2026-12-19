<script setup>
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import UiButton from '@/components/ui/UiButton.vue'

const { t } = useI18n()
const { localePath } = useLocale()
</script>

<template>
  <main class="notfound ui-container">
    <h1 class="ui-text-headline-lg">{{ t('states.notFoundTitle') }}</h1>
    <p class="ui-text-body-lg notfound__msg">{{ t('states.notFoundMessage') }}</p>
    <UiButton :href="localePath('/')">{{ t('actions.backHome') }}</UiButton>
  </main>
</template>

<style scoped>
.notfound { padding-block: var(--section-y); text-align: left; min-height: 50vh; }
.notfound h1 { margin: 0 0 var(--gutter-md); color: var(--color-text-primary); }
.notfound__msg { margin: 0 0 var(--gutter-lg); color: var(--color-text-secondary); }
</style>
