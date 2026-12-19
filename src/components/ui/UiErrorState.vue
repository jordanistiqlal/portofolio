<script setup>
// Semua teks datang dari parent (i18n); komponen ini tidak punya string sendiri.
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  retryLabel: { type: String, default: '' },
})
defineEmits(['retry'])
</script>

<template>
  <div class="ui-error" role="alert">
    <p class="ui-error__title">{{ title }}</p>
    <p v-if="message" class="ui-error__msg">{{ message }}</p>
    <button v-if="retryLabel" type="button" class="ui-error__retry" @click="$emit('retry')">{{ retryLabel }}</button>
  </div>
</template>

<style scoped>
.ui-error {
  padding: var(--card-pad); border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: var(--color-danger-soft); color: var(--color-on-danger-soft); text-align: left;
}
.ui-error__title { margin: 0; font: var(--fw-title-sm) var(--fs-title-sm)/var(--lh-title-sm) var(--font-body); }
.ui-error__msg { margin: 4px 0 0; font: var(--fw-body-sm) var(--fs-body-sm)/var(--lh-body-sm) var(--font-body); }
.ui-error__retry {
  margin-top: var(--gutter-md); padding: 8px 14px; border-radius: var(--radius); cursor: pointer;
  border: 1px solid var(--color-on-danger-soft); background: var(--color-background); color: var(--color-on-danger-soft);
  font: var(--fw-label-lg) var(--fs-label-lg)/var(--lh-label-lg) var(--font-body);
}
.ui-error__retry:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
</style>
