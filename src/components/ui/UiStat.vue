<script setup>
// Tile statistik (angka besar + label). Dipakai di hero.
defineProps({
  value: { type: String, required: true },
  label: { type: String, required: true },
})
</script>

<template>
  <div class="ui-stat">
    <p class="ui-stat__value ui-tabular">{{ value }}</p>
    <p class="ui-stat__label">{{ label }}</p>
  </div>
</template>

<style scoped>
.ui-stat {
  box-sizing: border-box; height: 100%; text-align: left;
  padding: var(--card-pad);
  background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md);
  transition: box-shadow var(--dur-state) var(--ease-state);
}
.ui-stat:hover { box-shadow: var(--shadow-md); }
.ui-stat__value {
  margin: 0 0 4px; color: var(--color-text-primary);
  font: var(--fw-metric-lg) var(--fs-metric-lg)/var(--lh-metric-lg) var(--font-display); letter-spacing: var(--ls-metric-lg);
}
.ui-stat__label { margin: 0; color: var(--color-text-secondary); font: var(--fw-body-md) var(--fs-body-md)/var(--lh-body-md) var(--font-body); }
@media (max-width: 767.98px) {
  .ui-stat { padding: var(--gutter-md); }
  .ui-stat__value { margin-bottom: 2px; }
  .ui-stat__label { font-size: var(--fs-body-sm); line-height: var(--lh-body-sm); }
}
</style>
