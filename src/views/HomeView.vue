<script setup>
// Urutan mengikuti desain: About, Journey, Skills, Projects, Certifications.
// Bagian 9 (Contact) menyusul.
import HeroSection from '@/components/HeroSection.vue'
import JourneySection from '@/components/journey/JourneySection.vue'
import SkillsSection from '@/components/skills/SkillsSection.vue'
import ProjectsSection from '@/components/projects/ProjectsSection.vue'
import ProjectModal from '@/components/projects/ProjectModal.vue'
import CertificationsSection from '@/components/certs/CertificationsSection.vue'
</script>

<template>
  <main>
    <HeroSection />
    <JourneySection />
    <SkillsSection />
    <ProjectsSection />
    <CertificationsSection />
  </main>
  <ProjectModal />
</template>
