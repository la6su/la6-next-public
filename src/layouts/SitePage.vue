<script setup lang="ts">
import ScreeningPage from '../components/ScreeningPage.vue'
import StudioIcon from '../components/StudioIcon.vue'
import navCss from '../styles/portfolio-navigation.css?inline'
import studyCss from '../styles/spatial-study.css?inline'
import storylineCss from '../styles/components/storyline.less?inline'
import criticalCss from '../styles/critical.less?inline'
import bootstrap from '../scripts/theme-bootstrap.js?raw'
import toggle from '../scripts/theme-toggle.js?raw'
import Topbar from '../components/Topbar.vue'
import SiteMenu from '../components/SiteMenu.vue'
import StorylineRail from '../components/StorylineRail.vue'
import { languages, localizedPath, origin, type Lang, type RailStep } from '../site'

const props = defineProps<{
  lang: Lang
  path: string
  title: string
  description: string
  ogImage?: { path: string; alt: string }
  pageCritical?: string
  steps?: RailStep[]
  showreel?: boolean | 'with-sound'
  ogType?: 'website' | 'article'
  publishedTime?: string
}>()

const spatialStudy = props.path === '/' || props.path === '/works'
const canonical = origin + localizedPath(props.path, props.lang)
const screeningBoot = `
;(() => {
  try {
    const root = document.documentElement
    if (
      root.dataset.visualMode !== 'lite' &&
      matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      root.dataset.sceneLoading = ''
      setTimeout(() => root.removeAttribute('data-scene-loading'), 7000)
    }
  } catch (_) {}
})()
`
const ogLocale = props.lang === 'ru' ? 'ru_RU' : 'en_US'
</script>

<template>
  <html :lang="lang">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <title>{{ title }}</title>
      <meta name="description" :content="description" />
      <link rel="icon" href="/logo.svg" type="image/svg+xml" />
      <link rel="canonical" :href="canonical" />
      <link
        v-for="locale in languages"
        :key="locale"
        rel="alternate"
        :hreflang="locale"
        :href="origin + localizedPath(path, locale)"
      />
      <meta property="og:type" :content="ogType ?? 'website'" />
      <meta property="og:site_name" content="LA6" />
      <meta property="og:locale" :content="ogLocale" />
      <meta property="og:title" :content="title" />
      <meta property="og:description" :content="description" />
      <meta
        property="og:image"
        :content="origin + (ogImage?.path ?? '/assets/studio/portal-1600.webp')"
      />
      <meta
        property="og:image:alt"
        :content="
          ogImage?.alt ??
          (lang === 'ru'
            ? 'Вход в галерею LA6. Красный свет в бетонном проёме.'
            : 'Entrance to the LA6 gallery. Red light in a concrete doorway.')
        "
      />
      <meta name="twitter:card" content="summary_large_image" />
      <meta property="og:url" :content="canonical" />
      <meta v-if="publishedTime" property="article:published_time" :content="publishedTime" />
      <template v-if="spatialStudy">
        <meta name="theme-color" content="#26292c" />
        <style v-html="studyCss"></style>
      </template>
      <template v-else>
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000000" />
        <link rel="stylesheet" href="/src/styles/site.less" />
        <slot name="styles" />
        <style
          v-html="criticalCss + (steps?.length ? storylineCss : '') + (pageCritical ?? '')"
        ></style>
      </template>
      <style v-html="navCss"></style>
      <link rel="stylesheet" href="/src/styles/site-menu.css" />
      <script v-html="bootstrap"></script>
      <script v-if="spatialStudy" v-html="screeningBoot"></script>
    </head>
    <body>
      <a v-if="!spatialStudy" class="jlz-skip-link" href="#main-content">
        {{ lang === 'ru' ? 'Перейти к содержанию' : 'Skip to content' }}
      </a>
      <Topbar :lang="lang" :path="path" :screening="spatialStudy" />
      <template v-if="spatialStudy">
        <ScreeningPage :lang="lang" :gallery="path === '/works'" />
        <script type="module" src="/src/islands/interval.ts"></script>
        <script type="module" src="/src/islands/link-return.ts"></script>
      </template>
      <template v-else>
        <main id="main-content" tabindex="-1">
          <slot />
        </main>
        <dialog
          v-if="showreel"
          id="showreel-dialog"
          class="jlz-showreel-dialog"
          aria-labelledby="showreel-title"
        >
          <button
            class="jlz-showreel-dialog__close"
            type="button"
            :aria-label="lang === 'ru' ? 'Закрыть видео' : 'Close film'"
          >
            <StudioIcon name="close" />
          </button>
          <h2 id="showreel-title" class="uk-h3">{{ lang === 'ru' ? 'Видео' : 'Film' }}</h2>
          <p id="showreel-description" class="jlz-visually-hidden"></p>
          <video
            width="960"
            height="554"
            preload="none"
            :muted="showreel !== 'with-sound'"
            playsinline
            controls
            aria-labelledby="showreel-title"
          ></video>
        </dialog>
        <slot name="footer" />
        <script v-if="path !== '/lab'" type="module" src="/src/islands/scroll-motion.js"></script>
        <script v-if="showreel" type="module" src="/src/islands/showreel.ts"></script>
        <StorylineRail v-if="steps?.length" :lang="lang" :steps="steps" />
      </template>
      <SiteMenu :lang="lang" :path="path" :screening="spatialStudy" />
      <script type="module" src="/src/islands/site-menu.ts"></script>
      <script v-html="toggle"></script>
    </body>
  </html>
</template>
