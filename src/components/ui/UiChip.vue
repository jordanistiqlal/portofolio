<script setup>
import { computed } from 'vue'

const props = defineProps({
  tone: { type: String, default: 'neutral', validator: (v) => ['neutral', 'success'].includes(v) },
  dot: { type: Boolean, default: false },
  // Chip yang bisa diklik (mis. skill). Dirender sebagai <button>.
  interactive: { type: Boolean, default: false },
  selected: { type: Boolean, default: false },
  count: { type: [Number, String], default: null },
})
defineEmits(['click'])

const tag = computed(() => (props.interactive ? 'button' : 'span'))
</script>

<template>
  <component
    :is="tag"
    :type="interactive ? 'button' : undefined"
    :aria-pressed="interactive ? String(selected) : undefined"
    :class="['ui-chip', `ui-chip--${tone}`, { 'ui-chip--interactive': interactive, 'is-selected': selected }]"
    @click="interactive && $emit('click', $event)"
  >
    <span v-if="dot" class="ui-chip__dot" aria-hidden="true" />
    <span class="ui-chip__label"><slot /></span>
    <span v-if="count !== null && count !== ''" class="ui-chip__count ui-tabular">{{ count }}</span>
  </component>
</template>

<style scoped>
.ui-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--gutter-sm);
  padding: 4px 12px;
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text-primary);
  font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body);
}
.ui-chip--success { background: var(--color-success-soft); color: var(--color-on-success-soft); }
.ui-chip__dot { width: 8px; height: 8px; border-radius: var(--radius-full); background: var(--color-success); flex: none; }

.ui-chip--interactive { padding: 6px 12px; gap: var(--gutter-xs); cursor: pointer;
  transition: background-color var(--dur-state) var(--ease-state), border-color var(--dur-state) var(--ease-state), color var(--dur-state) var(--ease-state); }
.ui-chip--interactive:hover,
.ui-chip--interactive.is-selected { border-color: var(--color-primary); background: var(--color-primary-soft); color: var(--color-on-primary-soft); }
@media (max-width: 767.98px) { .ui-chip--interactive { min-height: 44px; } }
.ui-chip--interactive:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }

.ui-chip__count {
  padding: 2px 6px;
  border-radius: var(--radius-full);
  background: var(--color-background);
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body);
}
</style>
