<script setup>
// Halaman pratinjau komponen. HANYA untuk dev (`npm run dev`, buka /#ui-kit).
// Teks di sini adalah contoh label, bukan konten portofolio, dan tidak ikut build produksi.
import { ref } from 'vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiChip from '@/components/ui/UiChip.vue'
import UiCard from '@/components/ui/UiCard.vue'
import UiSectionTitle from '@/components/ui/UiSectionTitle.vue'
import UiTabs from '@/components/ui/UiTabs.vue'
import UiIcon from '@/components/ui/UiIcon.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import UiErrorState from '@/components/ui/UiErrorState.vue'
import UiLevelBar from '@/components/ui/UiLevelBar.vue'

const tab = ref('all')
const tabs = [
  { value: 'all', label: 'All' }, { value: 'work', label: 'Work' },
  { value: 'education', label: 'Education' }, { value: 'others', label: 'Others' },
]
const skill = ref('')
const socials = ['mail', 'linkedin', 'github', 'twitter', 'facebook', 'instagram']
</script>

<template>
  <main class="kit">
    <div class="ui-container kit__wrap">
      <UiSectionTitle title="Section title" :count="12" subtitle="Subtitle muncul bila diisi" />

      <section class="kit__block">
        <h3 class="kit__h">Button</h3>
        <div class="kit__row">
          <UiButton>Primary md</UiButton>
          <UiButton variant="secondary">Secondary</UiButton>
          <UiButton variant="tertiary">Tertiary <template #icon-end><UiIcon name="arrow-right" /></template></UiButton>
          <UiButton size="sm"><template #icon-start><UiIcon name="download" /></template>Primary sm</UiButton>
          <UiButton disabled>Disabled</UiButton>
          <UiButton href="#kit" external variant="secondary">Link</UiButton>
        </div>
      </section>

      <section class="kit__block">
        <h3 class="kit__h">Chip &amp; Badge</h3>
        <div class="kit__row">
          <UiChip tone="success" dot>Open to work</UiChip>
          <UiChip>Static</UiChip>
          <UiChip interactive :selected="skill === 'a'" count="12" @click="skill = skill === 'a' ? '' : 'a'">Laravel</UiChip>
          <UiChip interactive :selected="skill === 'b'" count="7" @click="skill = skill === 'b' ? '' : 'b'">Flask</UiChip>
        </div>
        <div class="kit__row">
          <UiBadge tone="primary">Website · AI</UiBadge>
          <UiBadge tone="success" dot>Live</UiBadge>
          <UiBadge tone="amber">Research</UiBadge>
          <UiBadge tone="danger">Archived</UiBadge>
          <UiBadge>Laravel</UiBadge>
        </div>
      </section>

      <section class="kit__block">
        <h3 class="kit__h">Tabs</h3>
        <UiTabs v-model="tab" :items="tabs" label="Filter journey entries" />
      </section>

      <section class="kit__block">
        <h3 class="kit__h">Card</h3>
        <div class="kit__grid">
          <UiCard>
            <h4 class="ui-text-title-sm">Elevated card</h4>
            <p class="ui-text-body-sm kit__muted">Kartu berisi padat, hover memunculkan bayangan.</p>
          </UiCard>
          <UiCard variant="action">
            <template #media><div class="kit__img" /></template>
            <div class="kit__row"><UiBadge tone="primary">Website</UiBadge><UiBadge tone="success" dot>Live</UiBadge></div>
            <h4 class="ui-text-title-md">Action card</h4>
            <p class="ui-text-body-sm kit__muted">Media 16:10, badan, dan footer aksi.</p>
            <template #footer>
              <UiButton variant="tertiary" size="sm">Case study <template #icon-end><UiIcon name="arrow-right" /></template></UiButton>
              <UiIcon name="github" />
            </template>
          </UiCard>
          <UiCard>
            <div class="kit__row"><UiIcon v-for="n in socials" :key="n" :name="n" :size="20" /></div>
            <p class="ui-text-label-md" style="margin-top:12px">Level bar</p>
            <UiLevelBar :value="4" label="Sample proficiency 4 out of 5" />
          </UiCard>
        </div>
      </section>

      <section class="kit__block">
        <h3 class="kit__h">Skeleton &amp; Error</h3>
        <div class="kit__grid">
          <div><UiSkeleton height="160px" radius="var(--radius-md)" /><div style="height:8px" /><UiSkeleton width="60%" /></div>
          <UiErrorState title="Could not load this section" message="Sample message" retry-label="Try again" />
        </div>
      </section>

      <section class="kit__block">
        <h3 class="kit__h">Tipografi</h3>
        <p class="ui-text-display-lg">Display lg</p>
        <p class="ui-text-headline-lg">Headline lg</p>
        <p class="ui-text-headline-sm">Headline sm</p>
        <p class="ui-text-body-lg">Body lg — Inter 16/26</p>
        <p class="ui-text-label-md">Label md</p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.kit { background: var(--color-background); color: var(--color-text-primary); font-family: var(--font-body); padding: var(--section-y) 0; min-height: 100vh; text-align: left; }
.kit__wrap > * + * { margin-top: var(--gutter-xl); }
.kit__h { margin: 0 0 var(--gutter-md); font: var(--fw-label-md) var(--fs-label-md)/var(--lh-label-md) var(--font-body); text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-secondary); }
.kit__row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--gutter-sm); margin-bottom: var(--gutter-sm); }
.kit__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: var(--gutter-lg); align-items: stretch; }
.kit__muted { color: var(--color-text-secondary); margin: 4px 0 0; }
.kit__img { width: 100%; height: 100%; background: linear-gradient(135deg, var(--color-primary-soft), var(--color-surface)); }
p { margin: 0; }
</style>
