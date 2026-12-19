<script setup>
import SiteHeader from './components/SiteHeader.vue'
import FooterVue from './components/FooterVue.vue'
import { provideSiteData } from './composables/useSiteData'

// Profile & stats dimuat sekali dan dipakai bersama oleh header dan hero.
provideSiteData()
</script>

<template>
  <SiteHeader />
  <RouterView />
  <FooterVue />
</template>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

.img-fluid{
    border-radius: 20px;
}
a .fab{
    color: #6c757d;
}

h1 h2 h3 h4 .text-secondary{
  color: #6c757d !important;
}
.text-uppercase{
  float: left;
}
.content-split{
  border-right: 1px rgb(142, 136, 136) dashed !important;
}

.post-image img{
  height: 100% !important;
  width: 100%;
}

@media screen and (max-width: 768px) {
  .content-split{
    border-right: 0px !important;
    border-bottom: 1px rgb(142, 136, 136) dashed !important;
  }
  .content-head .full-row{
      padding-top: 0px !important;
      margin-top: 0px !important;
  }
}

@media screen and (max-width: 991.98px){
  .full-row {
    padding: 0px 0 !important;
  }
  .post-image img{
    height: 100% !important;
    width: 50% !important;
  }
}
.paragraph{
    text-align: justify;
}
</style>
