<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import type { Lang } from '../site'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
</script>

<template>
  <SitePage
    :lang="lang"
    path="/"
    :title="
      ru ? 'LA6 — Сайты, 3D и дополненная реальность' : 'LA6 — Websites, 3D and augmented reality'
    "
    :description="
      ru
        ? 'Цифровая лаборатория LA6. Сайты, 3D-фильмы и проекты в дополненной реальности.'
        : 'LA6 digital lab. Explore websites, 3D films and augmented reality projects.'
    "
  />
</template>
