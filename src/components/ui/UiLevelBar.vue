<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, required: true },
  max: { type: Number, default: 5 },
  label: { type: String, required: true }, // mis. "Indonesian proficiency 5 out of 5", dari parent
})
const segments = computed(() => Array.from({ length: props.max }, (_, i) => i < Math.round(props.value)))
</script>

<template>
  <div class="ui-level" role="img" :aria-label="label">
    <span v-for="(on, i) in segments" :key="i" :class="['ui-level__seg', { 'is-on': on }]" />
  </div>
</template>

<style scoped>
.ui-level { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 6px; }
.ui-level__seg { height: 8px; border-radius: var(--radius-full); background: var(--color-border); }
.ui-level__seg.is-on { background: var(--color-primary); }
</style>
