<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

// Modal berbasis <dialog> bawaan browser: perangkap fokus, Esc menutup, dan latar inert sudah ditangani
// browser. Komponen ini menambah: klik latar menutup, kunci scroll halaman, dan fokus kembali ke pemicu.
const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  closeLabel: { type: String, required: true }, // dari i18n
  titleId: { type: String, default: 'ui-modal-title' },
  wide: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

const dlg = ref(null)
let opener = null

function sync(v) {
  const d = dlg.value
  if (!d) return
  if (v && !d.open) {
    opener = document.activeElement
    d.showModal()
    document.documentElement.classList.add('ui-scroll-lock')
  } else if (!v && d.open) {
    d.close()
  }
}
watch(() => props.open, sync, { flush: 'post' })
// Terbuka sejak awal (mis. tautan ?project=...) tidak memicu watch di atas.
onMounted(() => sync(props.open))

function onClose() {
  document.documentElement.classList.remove('ui-scroll-lock')
  const el = opener
  opener = null
  if (el && typeof el.focus === 'function' && document.contains(el)) el.focus()
  emit('close')
}
function onBackdrop(e) { if (e.target === dlg.value) dlg.value.close() }

onBeforeUnmount(() => document.documentElement.classList.remove('ui-scroll-lock'))
</script>

<template>
  <dialog ref="dlg" :class="['ui-modal', { 'ui-modal--wide': wide }]" :aria-labelledby="titleId" @close="onClose" @click="onBackdrop">
    <div v-if="open" class="ui-modal__panel">
      <header class="ui-modal__head">
        <h3 :id="titleId" class="ui-modal__title">{{ title }}</h3>
        <button type="button" class="ui-modal__close" :aria-label="closeLabel" @click="dlg.close()">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" /></svg>
        </button>
      </header>
      <div class="ui-modal__body"><slot /></div>
      <footer v-if="$slots.footer" class="ui-modal__foot"><slot name="footer" /></footer>
    </div>
  </dialog>
</template>

<style scoped>
.ui-modal {
  padding: 0; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-text-primary);
  width: min(720px, calc(100vw - 32px)); max-height: calc(100vh - 32px); box-shadow: var(--shadow-md); text-align: left;
}
.ui-modal--wide { width: min(880px, calc(100vw - 32px)); }
.ui-modal::backdrop { background: rgb(15 23 42 / 0.55); }
.ui-modal__panel { display: flex; flex-direction: column; gap: var(--gutter-md); padding: var(--card-pad); max-height: calc(100vh - 34px); box-sizing: border-box; }
.ui-modal__head { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-md); }
.ui-modal__title { margin: 0; font: var(--fw-title-md) var(--fs-title-md)/var(--lh-title-md) var(--font-display); color: var(--color-text-primary); float: none; text-align: left; overflow-wrap: anywhere; }
.ui-modal__close {
  flex: none; width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; border-radius: var(--radius-sm);
  border: 1px solid var(--color-border); background: var(--color-background); color: var(--color-text-secondary); cursor: pointer;
}
@media (max-width: 767.98px) { .ui-modal__close { width: 44px; height: 44px; } }
.ui-modal__close:hover { color: var(--color-text-primary); border-color: var(--color-muted); }
.ui-modal__close:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.ui-modal__body { overflow: auto; min-height: 0; }
.ui-modal__foot { display: flex; flex-wrap: wrap; gap: var(--gutter-sm); justify-content: flex-end; }
</style>

<style>
html.ui-scroll-lock { overflow: hidden; }
</style>
