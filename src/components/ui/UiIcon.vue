<script setup>
import { computed } from 'vue'
import {
  ArrowRight, ArrowUp, ArrowLeft, Award, BrainCircuit, Briefcase, Check, ChevronDown, ChevronUp,
  Container, Copy, Download, ExternalLink, Facebook, FileText, GitBranch, Github, GraduationCap,
  Instagram, LayoutTemplate, Linkedin, Mail, MapPin, Menu, Search, Server, Smartphone, Twitter, X,
  Globe, Database, Layers, Code, Cpu, Building2,
} from 'lucide-vue-next'

// Daftar putih ikon (tree-shaking). Tambah di sini bila bagian lain butuh.
const icons = {
  'arrow-right': ArrowRight, 'arrow-up': ArrowUp, 'arrow-left': ArrowLeft, award: Award,
  'brain-circuit': BrainCircuit, briefcase: Briefcase, check: Check, 'chevron-down': ChevronDown,
  'chevron-up': ChevronUp, container: Container, copy: Copy, download: Download,
  'external-link': ExternalLink, facebook: Facebook, 'file-text': FileText, 'git-branch': GitBranch,
  github: Github, 'graduation-cap': GraduationCap, instagram: Instagram,
  'layout-template': LayoutTemplate, linkedin: Linkedin, mail: Mail, 'map-pin': MapPin, menu: Menu,
  search: Search, server: Server, smartphone: Smartphone, twitter: Twitter, x: X, globe: Globe,
  database: Database, layers: Layers, code: Code, cpu: Cpu, 'building-2': Building2,
}

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 16 },
  // Isi hanya bila ikon membawa makna sendiri; kosong = dekoratif (disembunyikan dari pembaca layar)
  label: { type: String, default: '' },
})

const comp = computed(() => icons[props.name] || null)
</script>

<template>
  <component
    :is="comp"
    v-if="comp"
    class="ui-icon"
    :size="size"
    :stroke-width="2"
    :aria-hidden="label ? undefined : 'true'"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    focusable="false"
  />
</template>

<style scoped>
.ui-icon { flex: none; }
</style>
