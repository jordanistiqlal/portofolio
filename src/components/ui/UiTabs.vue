<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, required: true },
  items: { type: Array, required: true }, // [{ value, label }]
  label: { type: String, required: true }, // nama tablist untuk pembaca layar (dari i18n)
  idPrefix: { type: String, default: 'tab' },
})
const emit = defineEmits(['update:modelValue'])
const tabs = ref([])

function select(v) { emit('update:modelValue', v) }

// Pola WAI-ARIA: panah kiri/kanan, Home, End memindahkan fokus dan pilihan.
function onKey(e, i) {
  const n = props.items.length
  let next = null
  if (e.key === 'ArrowRight') next = (i + 1) % n
  else if (e.key === 'ArrowLeft') next = (i - 1 + n) % n
  else if (e.key === 'Home') next = 0
  else if (e.key === 'End') next = n - 1
  if (next === null) return
  e.preventDefault()
  select(props.items[next].value)
  tabs.value[next]?.focus()
}
</script>

<template>
  <div class="ui-tabs" role="tablist" :aria-label="label">
    <button
      v-for="(it, i) in items"
      :id="`${idPrefix}-${it.value}`"
      :key="it.value"
      :ref="(el) => (tabs[i] = el)"
      type="button"
      role="tab"
      :aria-selected="String(it.value === modelValue)"
      :tabindex="it.value === modelValue ? 0 : -1"
      :class="['ui-tabs__tab', { 'is-active': it.value === modelValue }]"
      @click="select(it.value)"
      @keydown="onKey($event, i)"
    >{{ it.label }}</button>
  </div>
</template>

<style scoped>
.ui-tabs {
  display: inline-flex; align-items: center; gap: var(--gutter-xs); padding: 4px;
  border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border);
}
.ui-tabs__tab {
  padding: 6px 14px; border-radius: var(--radius-full); border: 1px solid transparent; background: transparent;
  color: var(--color-text-secondary); cursor: pointer;
  font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body);
  transition: background-color var(--dur-state) var(--ease-state), color var(--dur-state) var(--ease-state);
}
.ui-tabs__tab:hover { color: var(--color-text-primary); }
.ui-tabs__tab.is-active { background: var(--color-background); color: var(--color-text-primary); border-color: var(--color-border); box-shadow: 0 1px 2px rgb(0 0 0 / 0.05); }
.ui-tabs__tab:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
</style>
