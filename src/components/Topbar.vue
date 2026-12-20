<script setup lang="ts">
import LogoMark from './LogoMark.vue'
import type { Lang } from '../site'

const { lang, screening } = defineProps<{
  lang: Lang
  path: string
  screening: boolean
}>()
const ru = lang === 'ru'
const menuLabel = ru ? 'Меню' : 'Menu'
const home = screening ? '#reel' : ru ? '/ru/#reel' : '/#reel'
</script>

<template>
  <header class="portfolio-bar">
    <a class="portfolio-sign" :href="home" :aria-label="ru ? 'LA6 — шоурил' : 'LA6 — showreel'">
      <LogoMark />
    </a>
    <button
      class="portfolio-menu-button"
      type="button"
      popovertarget="site-menu"
      aria-controls="site-menu"
      :aria-label="menuLabel"
    >
      <span>{{ menuLabel }}</span>
      <i aria-hidden="true"></i>
    </button>
    <a class="portfolio-menu-fallback" href="#site-menu">{{ menuLabel }}</a>
  </header>
</template>
