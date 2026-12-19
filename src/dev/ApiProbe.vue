<script setup>
// Probe lapisan API. HANYA dev: route /__dev/api-probe. Tidak ikut build produksi.
import { useI18n } from 'vue-i18n'
import AsyncSection from '@/components/AsyncSection.vue'
import LangSwitch from '@/components/LangSwitch.vue'
import { useFeaturedProjects, useProfile, useStats } from '@/composables/useApi'

const { t } = useI18n()
const sections = [
  { key: 'profile', r: useProfile() },
  { key: 'stats', r: useStats() },
  { key: 'featured', r: useFeaturedProjects() },
]
</script>

<template>
  <main class="ui-container probe">
    <div class="probe__bar"><LangSwitch /><span class="ui-text-label-md">{{ t('lang.label') }}</span></div>
    <section v-for="s in sections" :key="s.key" class="probe__sec" :data-probe="s.key" :data-status="s.r.status.value">
      <h2 class="ui-text-title-sm">{{ s.key }}
        <small class="ui-text-label-sm">{{ s.r.status.value }}<template v-if="s.r.refreshing.value"> · refreshing</template></small>
      </h2>
      <AsyncSection :status="s.r.status.value" :empty="s.r.isEmpty.value" @retry="s.r.reload()">
        <pre class="probe__pre">{{ JSON.stringify({ data: s.r.data.value, meta: s.r.meta.value }, null, 1) }}</pre>
        <template #empty><p class="ui-text-body-sm">{{ t('states.empty') }}</p></template>
      </AsyncSection>
    </section>
  </main>
</template>

<style scoped>
.probe { padding-block: var(--gutter-xl); text-align: left; }
.probe__bar { display: flex; gap: var(--gutter-md); align-items: center; margin-bottom: var(--gutter-lg); }
.probe__sec { margin-bottom: var(--gutter-lg); }
.probe__pre { margin: 0; padding: var(--gutter-md); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); font-size: 12px; max-height: 220px; overflow: auto; }
</style>
