<script setup>
defineProps({
  tone: { type: String, default: 'neutral', validator: (v) => ['neutral', 'primary', 'success', 'amber', 'danger'].includes(v) },
  dot: { type: Boolean, default: false },
})
</script>

<template>
  <span :class="['ui-badge', `ui-badge--${tone}`]">
    <span v-if="dot" class="ui-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<style scoped>
.ui-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  border-radius: var(--radius-full);
  border: 1px solid transparent;
  font: var(--fw-label-sm) var(--fs-label-sm)/var(--lh-label-sm) var(--font-body);
  letter-spacing: var(--ls-label-sm);
  white-space: nowrap;
}
.ui-badge--neutral { background: var(--color-surface); border-color: var(--color-border); color: var(--color-text-secondary); }
.ui-badge--primary { background: var(--color-primary-soft); color: var(--color-on-primary-soft); }
.ui-badge--success { background: var(--color-success-soft); color: var(--color-on-success-soft); }
.ui-badge--amber { background: var(--color-amber-soft); color: var(--color-on-amber-soft); }
.ui-badge--danger { background: var(--color-danger-soft); color: var(--color-on-danger-soft); }
.ui-badge__dot { width: 6px; height: 6px; border-radius: var(--radius-full); background: currentColor; }
.ui-badge--success .ui-badge__dot { background: var(--color-success); }
</style>
