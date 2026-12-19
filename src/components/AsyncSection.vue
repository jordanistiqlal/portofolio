<script setup>
import { useI18n } from 'vue-i18n'
import UiErrorState from '@/components/ui/UiErrorState.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'

// Pembungkus status per section: skeleton -> konten, atau error dengan "Coba lagi".
// Pola pemakaian (section kosong tidak dirender sama sekali):
//   <section v-if="!isEmpty" id="..."> <AsyncSection :status="status" @retry="reload"> ... </AsyncSection> </section>
defineProps({
  status: { type: String, required: true }, // idle | loading | ready | error
  empty: { type: Boolean, default: false },
})
defineEmits(['retry'])
const { t } = useI18n()
</script>

<template>
  <div :aria-busy="status === 'loading' || status === 'idle' ? 'true' : 'false'">
    <template v-if="status === 'error'">
      <UiErrorState
        :title="t('states.errorTitle')"
        :message="t('states.errorMessage')"
        :retry-label="t('actions.retry')"
        @retry="$emit('retry')"
      />
    </template>
    <template v-else-if="status === 'loading' || status === 'idle'">
      <span class="ui-sr-only" role="status">{{ t('states.loading') }}</span>
      <slot name="skeleton"><UiSkeleton height="160px" radius="var(--radius-md)" /></slot>
    </template>
    <template v-else-if="empty"><slot name="empty" /></template>
    <template v-else><slot /></template>
  </div>
</template>
