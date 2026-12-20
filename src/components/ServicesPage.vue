<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import CaseChapter from './CaseChapter.vue'
import StudioIcon from './StudioIcon.vue'
import { cases } from '../cases'
import type { CaseId } from '../cases'
import { uiLabels } from '../site'
import type { Lang, RailStep } from '../site'
import serviceCss from '../styles/services.less?inline'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const prefix = ru ? '/ru' : ''
const title = ru ? 'Услуги' : 'Services'
const lead = ru
  ? 'Проектируем и разрабатываем сайты. Создаём 3D-ролики, AR-открытки и меню с заказом по QR-коду.'
  : 'We design and build websites, animate products in 3D and make AR postcards and QR menus.'
const myata = cases['myata-platinum'].sliderPreview!
const contact = ru ? 'Обсудить проект' : 'Discuss a project'
const featured = 'motion'

interface ServicePrint {
  src: string
  srcset?: string
  sizes: string
  width: number
  height: number
  alt: Record<Lang, string>
}

interface ServiceChapter {
  id: string
  label: Record<Lang, string>
  panel: { img: string; w: number; h: number; pos: string }
  project: CaseId
  anchor: string
  side: 'start' | 'end'
  mediaId: string
  actionId?: string
  title: Record<Lang, string>
  copy: Record<Lang, string>
  media: ServicePrint
  overlay?: ServicePrint
  action:
    { src: string; title: Record<Lang, string>; seconds: number } | { src: string; label: string }
}

const chapters: ServiceChapter[] = [
  {
    id: 'websites',
    label: { ru: 'Сайты', en: 'Websites' },
    panel: {
      img: '/assets/projects/art-concept/website-hero-960.webp',
      w: 960,
      h: 540,
      pos: 'center 58%',
    },
    project: 'art-concept',
    anchor: 'studio-site',
    side: 'end',
    mediaId: 'service-art-frame',
    actionId: 'service-art-action',
    title: { ru: 'Сайт для\nArt Concept', en: 'Art Concept\nwebsite' },
    action: { src: cases['art-concept'].url!, label: ru ? 'Открыть сайт' : 'Visit website' },
    copy: {
      ru: 'Для студии интерьеров сделали сайт с двумя разделами портфолио. Можно посмотреть дизайн-проекты и готовые интерьеры, а затем запросить консультацию.',
      en: 'We designed and built a portfolio for Art Concept. Visitors can browse design proposals and completed interiors, then request a consultation from a project page.',
    },
    media: {
      src: '/assets/projects/art-concept/site-desktop-960.webp',
      srcset:
        '/assets/projects/art-concept/site-desktop-480.webp 480w, /assets/projects/art-concept/site-desktop-960.webp 960w, /assets/projects/art-concept/site-desktop-1440.webp 1440w',
      sizes: '(min-width: 1000px) 45vw, 80vw',
      width: 960,
      height: 600,
      alt: {
        ru: 'Действующий сайт Art Concept на десктопе',
        en: 'The live Art Concept website on a desktop screen',
      },
    },
    overlay: {
      src: '/assets/projects/art-concept/site-works-390.webp',
      srcset:
        '/assets/projects/art-concept/site-works-390.webp 390w, /assets/projects/art-concept/site-works-780.webp 780w',
      sizes: '(min-width: 1000px) 12vw, 21vw',
      width: 390,
      height: 844,
      alt: {
        ru: 'Портфолио Art Concept на телефоне',
        en: 'The Art Concept portfolio on a phone',
      },
    },
  },
  {
    id: 'capabilities',
    label: { ru: 'AR-открытки', en: 'AR cards' },
    panel: {
      img: '/assets/projects/mospal/ar-scene-720.webp',
      w: 720,
      h: 540,
      pos: '45% center',
    },
    project: 'mospal',
    anchor: 'details',
    side: 'start',
    mediaId: 'service-mospal',
    title: { ru: 'Видео в букете', en: 'A film in a bouquet' },
    action: { ...cases.mospal.film!, seconds: 8 },
    copy: {
      ru: 'Связали поздравление с рисунком на открытке Mospal. Если навести на неё камеру телефона, над букетом появится 3D-телевизор с личным видео.',
      en: 'We linked a personal greeting to the illustration on a Mospal card. Point a phone camera at the card and a 3D TV appears above the bouquet to play the video.',
    },
    media: {
      src: '/assets/projects/mospal/ar-scene-720.webp',
      srcset:
        '/assets/projects/mospal/ar-scene-720.webp 720w, /assets/projects/mospal/ar-scene-1440.webp 1440w',
      sizes: '(min-width: 1000px) min(52vw, 88svh), 90vw',
      width: 720,
      height: 540,
      alt: {
        ru: '3D-телевизор показывает фото букета на открытке Mospal',
        en: 'A 3D television shows a bouquet on the Mospal card',
      },
    },
  },
  {
    id: 'motion',
    label: { ru: '3D-ролики', en: '3D films' },
    panel: {
      img: '/assets/projects/porsche-718-spyder/night-drive-1100.webp',
      w: 1100,
      h: 635,
      pos: '47% center',
    },
    project: 'porsche-718-spyder',
    anchor: 'details',
    side: 'end',
    mediaId: 'service-porsche-film',
    actionId: 'service-porsche',
    title: { ru: 'Porsche 718\nв движении', en: 'Porsche 718\nin motion' },
    copy: {
      ru: 'В независимом 3D-этюде о Porsche 718 Spyder мы поставили камеру почти у дороги. Блики уличных фонарей очерчивают капот и крылья.',
      en: 'We placed the camera low in front of the Porsche 718 Spyder for our independent CG study. As the car passes under streetlights, reflections outline the bonnet and wings.',
    },
    media: {
      src: '/assets/projects/porsche-718-spyder/night-drive-1100.webp',
      srcset:
        '/assets/projects/porsche-718-spyder/night-drive-640.webp 640w, /assets/projects/porsche-718-spyder/night-drive-1100.webp 1100w, /assets/projects/porsche-718-spyder/night-drive-1664.webp 1664w',
      sizes: '(min-width: 1000px) 52vw, 90vw',
      width: 1100,
      height: 635,
      alt: {
        ru: 'Кадр этюда «Ночной проезд»: Porsche 718 Spyder в ночном свете',
        en: 'A still from the night drive study: the Porsche 718 Spyder at night',
      },
    },
    action: { ...cases['porsche-718-spyder'].film!, seconds: 10 },
  },
  {
    id: 'automation',
    label: { ru: 'Веб-приложения', en: 'Web apps' },
    panel: {
      img: myata.src,
      w: 480,
      h: 600,
      pos: '60% center',
    },
    project: 'myata-platinum',
    anchor: 'details',
    side: 'start',
    mediaId: 'service-myata',
    title: { ru: 'Меню для\n«Мяты»', en: 'A menu\nfor Myata' },
    action: {
      src: cases['myata-platinum'].url + '?table=1',
      label: ru ? 'Меню стола № 1' : 'Table 1 menu',
    },
    copy: {
      ru: 'Мы связали меню с QR-кодом стола. Гость собирает корзину, видит сумму и показывает заказ официанту.',
      en: 'We linked the menu to each table’s QR code. Guests add dishes to their basket, check the total and show their order to the waiter.',
    },
    media: {
      src: myata.src,
      srcset: myata.srcset,
      sizes: '(min-width: 1000px) max(54vw, 80svh), 100vw',
      width: myata.width,
      height: myata.height,
      alt: myata.sliderAlt!,
    },
  },
]

const steps: RailStep[] = chapters.map(({ id, label }) => ({ id, label }))
</script>

<template>
  <SitePage
    :lang="lang"
    path="/services"
    :title="title + ' — LA6'"
    :description="lead"
    :steps="steps"
    :page-critical="serviceCss"
    showreel
  >
    <header id="services" class="service-room service-hero" aria-labelledby="services-title">
      <div class="service-brief">
        <h1 id="services-title">{{ title }}</h1>
        <nav class="service-directory" aria-labelledby="services-title">
          <a
            v-for="(chapter, i) in chapters"
            :id="'service-jump-' + chapter.id"
            :key="chapter.id"
            class="service-jump"
            :class="{ 'uk-active': chapter.id === featured }"
            :href="'#' + chapter.id"
          >
            <small aria-hidden="true">0{{ i + 1 }}</small
            >{{ chapter.label[lang] }}<StudioIcon name="next" />
          </a>
        </nav>
        <a id="service-contact" class="service-step" :href="prefix + '/contact'">
          {{ contact }} <StudioIcon name="open" />
        </a>
      </div>
      <div class="service-install">
        <a
          v-for="(chapter, i) in chapters"
          :key="chapter.id"
          :id="'service-panel-' + chapter.id"
          class="service-panel"
          :class="{ 'uk-active': chapter.id === featured }"
          :href="'#' + chapter.id"
          :aria-label="chapter.label[lang] + ' · ' + cases[chapter.project].title"
          tabindex="-1"
          :style="{ '--print': 'url(' + chapter.panel.img + ')', '--crop': chapter.panel.pos }"
        >
          <span class="service-reflection" aria-hidden="true"></span>
          <img
            :src="chapter.panel.img"
            :width="chapter.panel.w"
            :height="chapter.panel.h"
            alt=""
            decoding="async"
          />
          <span class="service-panel-tag" aria-hidden="true">
            <small>0{{ i + 1 }}</small>
            <span>{{
              ru && chapter.project === 'myata-platinum'
                ? 'Мята Platinum'
                : cases[chapter.project].title
            }}</span>
          </span>
        </a>
      </div>
    </header>

    <CaseChapter
      v-for="chapter in chapters"
      :key="chapter.id"
      :id="chapter.id"
      tabindex="-1"
      class="service-chapter"
      :class="[
        `service-chapter--${chapter.id}`,
        chapter.side === 'start' ? 'service-chapter--media-start' : '',
      ]"
      :label="chapter.label[lang]"
      :title="chapter.title[lang]"
      :copy="chapter.copy[lang]"
    >
      <template #actions>
        <a
          v-if="'seconds' in chapter.action"
          class="service-step"
          data-reveal="action"
          :href="chapter.action.src"
          :data-showreel-trigger="chapter.action.title[lang]"
        >
          <span
            >{{ ru ? 'Смотреть' : 'Watch' }} ·
            <time :datetime="'PT' + chapter.action.seconds + 'S'"
              >0:{{ String(chapter.action.seconds).padStart(2, '0') }}</time
            ></span
          >
          <StudioIcon name="play" />
        </a>
        <a
          v-else
          class="service-step"
          data-reveal="action"
          :href="chapter.action.src"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ chapter.action.label }} <StudioIcon name="open" />
        </a>
        <a
          class="uk-button uk-button-text service-visit"
          data-reveal="action"
          :id="chapter.actionId"
          :href="prefix + '/works/' + chapter.project + '#' + chapter.anchor"
          :aria-label="uiLabels.openCase[lang] + ': ' + cases[chapter.project].title"
        >
          {{ ru ? 'Кейс' : 'Case study' }} <StudioIcon name="open" />
        </a>
      </template>
      <a
        :id="chapter.mediaId"
        class="service-media"
        :class="{ 'service-media--prints': chapter.overlay }"
        :href="chapter.action.src"
        :target="'label' in chapter.action ? '_blank' : undefined"
        :rel="'label' in chapter.action ? 'noopener noreferrer' : undefined"
        :data-showreel-trigger="'title' in chapter.action ? chapter.action.title[lang] : undefined"
        :aria-label="
          'title' in chapter.action
            ? (ru ? 'Смотреть ' : 'Play ') + chapter.action.title[lang]
            : chapter.action.label
        "
      >
        <img
          :src="chapter.media.src"
          :srcset="chapter.media.srcset"
          :sizes="chapter.media.sizes"
          :width="chapter.media.width"
          :height="chapter.media.height"
          :alt="chapter.media.alt[lang]"
          :loading="chapter.overlay ? 'eager' : 'lazy'"
          :fetchpriority="chapter.overlay ? 'low' : undefined"
          :decoding="chapter.overlay ? 'sync' : 'async'"
        />
        <img
          v-if="chapter.overlay"
          class="service-print-overlay"
          :src="chapter.overlay.src"
          :srcset="chapter.overlay.srcset"
          :sizes="chapter.overlay.sizes"
          :width="chapter.overlay.width"
          :height="chapter.overlay.height"
          :alt="chapter.overlay.alt[lang]"
          loading="eager"
          fetchpriority="low"
          decoding="sync"
        />
        <span v-if="'seconds' in chapter.action" class="studio-glass" aria-hidden="true"
          ><StudioIcon name="play"
        /></span>
      </a>
    </CaseChapter>

    <template #styles>
      <link rel="stylesheet" href="/src/styles/service-chapters.less" />
    </template>
    <template #footer>
      <footer class="service-ending">
        <picture>
          <source media="(max-width: 699px)" srcset="/assets/studio/screening-tall.webp" />
          <img
            src="/assets/studio/screening-wide.webp"
            width="1440"
            height="810"
            loading="lazy"
            decoding="async"
            alt=""
          />
        </picture>
        <div class="service-ending-content">
          <span class="service-ending-label" data-reveal>{{
            ru ? 'Следующий шаг' : 'Next step'
          }}</span>
          <h2 data-reveal>{{ ru ? 'С чего начнём?' : 'Where do we start?' }}</h2>
          <p data-reveal="copy">
            {{
              ru
                ? 'Кто будет пользоваться проектом и что вы хотите ему показать? Для начала хватит двух фраз.'
                : 'Who is your project for, and what would you like to show them? A couple of lines will get us started.'
            }}
          </p>
          <a data-reveal="action" id="contact" class="service-step" :href="prefix + '/contact'"
            >{{ contact }} <StudioIcon name="open"
          /></a>
        </div>
        <nav class="service-ending-nav" :aria-label="ru ? 'После услуг' : 'After services'">
          <a class="uk-button uk-button-text" href="#services">{{
            ru ? 'К началу' : 'Back to top'
          }}</a>
          <a class="uk-button uk-button-text" :href="prefix + '/manifesto'"
            >{{ ru ? 'Манифест' : 'Manifesto' }} <StudioIcon name="next"
          /></a>
        </nav>
      </footer>
    </template>
    <script type="module" src="/src/islands/service-transition.ts"></script>
    <script type="module" src="/src/islands/link-return.ts"></script>
  </SitePage>
</template>
