<script setup lang="ts">
import type { CaseId, CatalogPreview } from '../cases'
import { homeWorks } from '../homeWorks'
import { uiLabels, type Lang } from '../site'
import { projectRoom } from '../project-room'
import StudioIcon from './StudioIcon.vue'

const { lang, path, screening } = defineProps<{ lang: Lang; path: string; screening: boolean }>()
const ru = lang === 'ru'
const prefix = ru ? '/ru' : ''
const studio = [
  {
    path: '/services',
    label: ru ? 'Услуги' : 'Services',
    preview: '/assets/projects/mospal/tsvetvill-bouquet-800.webp',
  },
  {
    path: '/manifesto',
    label: ru ? 'Манифест' : 'Manifesto',
    preview: '/assets/studio/manifesto/manifesto-hero.webp',
  },
  {
    path: '/blog',
    label: ru ? 'Журнал' : 'Journal',
    preview: '/assets/studio/portal-960.webp',
  },
  {
    path: '/lab',
    label: ru ? 'Лаборатория' : 'Lab',
    preview: '/assets/lab/wave-' + lang + '.webp',
  },
  {
    path: '/contact',
    label: ru ? 'Контакты' : 'Contact',
    preview: '/assets/studio/contact/at.webp',
  },
]
const menuTitles: Partial<Record<CaseId, string>> = {
  regionzhilstroy: ru ? 'Регионжилстрой' : 'Regionzhilstroy',
  'embroidered-map-chuvashia': ru ? 'Вышитая карта' : 'Embroidered Map',
}
const currentCase = homeWorks.find((work) => path === '/works/' + work.id)
const homeHref = screening ? '#reel' : prefix + '/#reel'
const galleryHref = screening
  ? '#works'
  : currentCase
    ? projectRoom(currentCase.id, lang).galleryHref
    : prefix + '/works'
type Section = {
  href: string
  label: string
  tab?: 'reel' | 'works'
  current?: 'location' | 'page'
  preview: string
}

/** Closest existing source near 960w of a catalog preview. */
function previewSrc(preview: CatalogPreview): string {
  const options = (preview.srcset ?? '')
    .split(',')
    .map((part) => part.trim().split(/\s+/))
    .filter((pair): pair is [string, string] => pair.length === 2 && pair[1]!.endsWith('w'))
    .map(([url, width]) => ({ url, width: Number.parseInt(width, 10) }))
  if (!options.length) return preview.src
  return options.reduce((best, option) =>
    Math.abs(option.width - 960) < Math.abs(best.width - 960) ? option : best,
  ).url
}

const sections: Section[] = [
  {
    href: homeHref,
    label: ru ? 'Шоурил' : 'Showreel',
    tab: 'reel',
    current: screening && path !== '/works' ? 'location' : undefined,
    preview: '/assets/studio/screening-wide.webp',
  },
  {
    href: galleryHref,
    label: ru ? 'Галерея работ' : 'Works gallery',
    tab: 'works',
    current: path.startsWith('/works') ? 'location' : undefined,
    preview: previewSrc((currentCase ?? homeWorks[0]!).panorama),
  },
  ...studio.map((page) => ({
    href: prefix + page.path,
    label: page.label,
    current:
      path === page.path
        ? ('page' as const)
        : path.startsWith(page.path + '/')
          ? ('location' as const)
          : undefined,
    preview: page.preview,
  })),
]
const ordinal = (index: number) => String(index + 1).padStart(2, '0')
</script>

<template>
  <nav id="site-menu" class="site-menu" popover :aria-label="uiLabels.siteMenu[lang]">
    <div class="menu-sheet">
      <div class="menu-projection" aria-hidden="true"></div>
      <button
        class="menu-close"
        autofocus
        type="button"
        popovertarget="site-menu"
        popovertargetaction="hide"
        :aria-label="uiLabels.closeMenu[lang]"
      >
        <StudioIcon name="close" />
      </button>
      <a
        class="menu-close-fallback"
        :href="screening ? (path === '/works' ? '#works' : '#reel') : '#main-content'"
        :aria-label="uiLabels.closeMenu[lang]"
      >
        <StudioIcon name="close" />
      </a>
      <div class="menu-panel">
        <div
          class="menu-filters"
          hidden
          role="group"
          :aria-label="ru ? 'Раздел меню' : 'Menu section'"
        >
          <button type="button" data-menu-filter="studio" aria-pressed="false">
            {{ ru ? 'Студия' : 'Studio' }}
          </button>
          <button type="button" data-menu-filter="work" aria-pressed="false">
            {{ ru ? 'Работы' : 'Works' }}
          </button>
        </div>
        <ul class="menu-results" :aria-label="ru ? 'Направления' : 'Destinations'">
          <li v-for="(page, index) in sections" :key="page.href">
            <a
              class="menu-entry"
              :href="page.href"
              :data-menu-tab="page.tab"
              data-kind="studio"
              :data-preview="page.preview"
              :aria-current="page.current"
            >
              <small class="menu-ordinal" aria-hidden="true">{{ ordinal(index) }}</small>
              <span class="menu-name">{{ page.label }}</span>
            </a>
          </li>
          <li v-for="(work, index) in homeWorks" :key="work.id">
            <a
              class="menu-entry"
              :href="prefix + '/works/' + work.id"
              :data-menu-work="work.id"
              data-kind="work"
              :data-preview="previewSrc(work.panorama)"
              :aria-current="path === '/works/' + work.id ? 'page' : undefined"
            >
              <small class="menu-ordinal" aria-hidden="true">{{ ordinal(index) }}</small>
              <span class="menu-name">{{ menuTitles[work.id] ?? work.title }}</span>
            </a>
          </li>
        </ul>
        <div class="menu-settings">
          <a
            data-language
            :href="ru ? path : '/ru' + path"
            :hreflang="ru ? 'en' : 'ru'"
            :lang="ru ? 'en' : 'ru'"
            >{{ ru ? 'English' : 'Русский' }}</a
          >
          <button id="theme-toggle" type="button" hidden aria-pressed="false">
            {{ ru ? 'Тёмная тема' : 'Dark theme' }}
          </button>
          <button id="visual-mode-toggle" type="button" hidden aria-pressed="false">
            {{ ru ? 'Лёгкая графика' : 'Lightweight visuals' }}
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>
