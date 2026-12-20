<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import StudioIcon from './StudioIcon.vue'
import { words } from '../lab-words'
import type { Lang } from '../site'
import style from '../styles/lab-words.less?inline'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const title = ru ? 'Лаборатория' : 'Lab'
const poster = '/assets/lab/wave-' + lang + '.webp'
const description = ru
  ? 'Три опыта с буквами. Изогните ленту, разгоните рой и соберите эхо из отражений.'
  : 'Three experiments in type. Bend a ribbon, scatter a swarm and bring reflections into focus.'
</script>

<template>
  <SitePage
    :lang="lang"
    path="/lab"
    :title="title + ' — LA6'"
    :description="description"
    :og-image="{ path: poster, alt: words[0][lang] }"
    :page-critical="style"
  >
    <article class="word-room" data-word="wave">
      <header class="uk-flex uk-flex-between uk-flex-middle">
        <h1>
          {{ title }} <small><span data-index>01</span> / 03</small>
        </h1>
      </header>
      <div class="word-field">
        <img fetchpriority="high" alt="" />
        <noscript><img :src="poster" alt="" /></noscript>
        <canvas hidden aria-hidden="true"></canvas>
        <h2 class="jlz-visually-hidden" aria-live="polite">{{ words[0][lang] }}</h2>
      </div>
      <nav hidden :aria-label="ru ? 'Опыты' : 'Experiments'">
        <a href="#echo" class="uk-flex uk-flex-middle" rel="prev"
          ><StudioIcon name="previous" /><span>{{ words[2][lang] }}</span></a
        >
        <div class="word-handle">
          <label for="word-progress">{{
            ru ? 'Удерживайте или тяните за стрелку' : 'Press and hold or drag the arrow'
          }}</label>
          <div class="word-track">
            <span><StudioIcon name="next" /></span>
            <input
              type="range"
              id="word-progress"
              min="0"
              max="100"
              step="1"
              value="0"
              aria-describedby="word-keys"
            />
          </div>
          <span class="jlz-visually-hidden" id="word-keys">{{
            ru
              ? 'Enter или End для следующего опыта, стрелки для выбора.'
              : 'Press Enter or End to advance, or use the arrows to choose.'
          }}</span>
        </div>
        <a href="#swarm" class="uk-flex uk-flex-middle" rel="next"
          ><span>{{ words[1][lang] }}</span
          ><StudioIcon name="next"
        /></a>
      </nav>
      <noscript
        ><p>{{ description }}</p>
        <a
          v-for="word in words"
          :key="word.id"
          :href="'/assets/lab/' + word.id + '-' + lang + '.webp'"
          >{{ word[lang] }}</a
        ></noscript
      >
    </article>
    <script type="module" src="/src/islands/lab-words.ts"></script>
    <script type="module" src="/src/islands/link-return.ts"></script>
  </SitePage>
</template>
