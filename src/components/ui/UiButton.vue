<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  variant: { type: String, default: 'primary', validator: (v) => ['primary', 'secondary', 'tertiary'].includes(v) },
  size: { type: String, default: 'md', validator: (v) => ['sm', 'md'].includes(v) },
  href: { type: String, default: '' }, // tautan biasa (eksternal / mailto)
  to: { type: [String, Object], default: null }, // navigasi router (tanpa muat ulang halaman)
  type: { type: String, default: 'button' },
  disabled: { type: Boolean, default: false },
  external: { type: Boolean, default: false },
})

const tag = computed(() => {
  if (props.disabled) return 'button'
  if (props.to) return RouterLink
  return props.href ? 'a' : 'button'
})
const attrs = computed(() => {
  if (tag.value === RouterLink) return { to: props.to }
  if (tag.value === 'a') return { href: props.href, ...(props.external ? { target: '_blank', rel: 'noopener noreferrer' } : {}) }
  return { type: props.type, disabled: props.disabled || undefined }
})
</script>

<template>
  <component :is="tag" v-bind="attrs" :class="['ui-button', `ui-button--${variant}`, `ui-button--${size}`]">
    <slot name="icon-start" />
    <span class="ui-button__label"><slot /></span>
    <slot name="icon-end" />
  </component>
</template>

<style scoped>
.ui-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--gutter-sm);
  border: 1px solid transparent;
  border-radius: var(--radius);
  font: var(--fw-label-lg) var(--fs-label-lg)/var(--lh-label-lg) var(--font-body);
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color var(--dur-state) var(--ease-state), border-color var(--dur-state) var(--ease-state),
    color var(--dur-state) var(--ease-state);
}
.ui-button--md { padding: 10px 20px; }
.ui-button--sm { padding: 8px 14px; gap: var(--gutter-xs); }

@media (max-width: 767.98px) { .ui-button--md, .ui-button--sm { min-height: 44px; } }

.ui-button--primary { background: var(--color-primary); color: var(--color-on-primary); }
.ui-button--primary:hover { background: var(--color-on-primary-soft); color: var(--color-on-primary); }

.ui-button--secondary { background: var(--color-background); color: var(--color-text-primary); border-color: var(--color-border); }
.ui-button--secondary:hover { background: var(--color-surface); border-color: var(--color-muted); color: var(--color-text-primary); }

.ui-button--tertiary { background: transparent; color: var(--color-primary); padding-inline: 12px; gap: var(--gutter-xs); }
.ui-button--tertiary:hover { background: var(--color-primary-soft); color: var(--color-primary); }

.ui-button:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.ui-button:disabled { opacity: 0.5; cursor: not-allowed; }
.ui-button__label { display: inline-flex; align-items: center; }
</style>
