<script setup>
defineProps({
  title: { type: String, required: true },
  // Hitungan di samping judul. null/undefined/0 tidak ditampilkan (jangan menampilkan "0" palsu).
  count: { type: Number, default: null },
  subtitle: { type: String, default: '' },
  as: { type: String, default: 'h2' },
})
</script>

<template>
  <div class="ui-section-title">
    <div class="ui-section-title__row">
      <component :is="as" class="ui-section-title__heading">{{ title }}</component>
      <span v-if="count" class="ui-section-title__count ui-tabular">{{ count }}</span>
    </div>
    <p v-if="subtitle" class="ui-section-title__sub">{{ subtitle }}</p>
    <div v-if="$slots.default" class="ui-section-title__extra"><slot /></div>
  </div>
</template>

<style scoped>
.ui-section-title__row { display: flex; align-items: center; gap: var(--gutter-sm); }
.ui-section-title__heading {
  margin: 0;
  font: var(--fw-headline-md) var(--fs-headline-md)/var(--lh-headline-md) var(--font-display);
  letter-spacing: var(--ls-headline-md);
  text-transform: uppercase;
  color: var(--color-text-primary);
  text-align: left;
  float: none;
}
.ui-section-title__count {
  padding: 2px 10px;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body);
}
.ui-section-title__sub { margin: 4px 0 0; color: var(--color-text-secondary); font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); text-align: left; }
</style>
