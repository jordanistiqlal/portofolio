<script setup>
defineProps({
  // elevated: kartu berisi padat. action: kartu dengan media di atas dan footer aksi.
  variant: { type: String, default: 'elevated', validator: (v) => ['elevated', 'action'].includes(v) },
  as: { type: String, default: 'article' },
})
</script>

<template>
  <component :is="as" :class="['ui-card', `ui-card--${variant}`]">
    <div v-if="variant === 'action' && $slots.media" class="ui-card__media"><slot name="media" /></div>
    <div :class="variant === 'action' ? 'ui-card__body' : 'ui-card__inner'"><slot /></div>
    <footer v-if="variant === 'action' && $slots.footer" class="ui-card__footer"><slot name="footer" /></footer>
  </component>
</template>

<style scoped>
.ui-card {
  box-sizing: border-box;
  height: 100%;
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: box-shadow var(--dur-state) var(--ease-state);
}
.ui-card:hover { box-shadow: var(--shadow-md); }
.ui-card--elevated .ui-card__inner { padding: var(--card-pad); height: 100%; box-sizing: border-box; }
.ui-card--action { display: flex; flex-direction: column; overflow: hidden; }
.ui-card__media { aspect-ratio: 16 / 10; background: var(--color-surface); border-bottom: 1px solid var(--color-border); overflow: hidden; }
.ui-card__media :deep(img) { width: 100%; height: 100%; object-fit: cover; display: block; }
.ui-card__body { padding: var(--card-pad); display: flex; flex-direction: column; flex: 1; gap: var(--gutter-md); }
.ui-card__footer {
  margin-top: auto;
  padding: var(--gutter-md) var(--card-pad) var(--card-pad);
  border-top: 1px solid var(--color-border);
  display: flex; align-items: center; justify-content: space-between;
}
</style>
