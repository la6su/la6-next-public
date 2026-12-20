<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import RoomLinks from './RoomLinks.vue'
import StudioIcon from './StudioIcon.vue'
import { manifestoPrinciples } from '../editorialPages'
import { caseImageSrcset } from '../cases'
import manifestoCss from '../styles/manifesto.less?inline'
import type { Lang } from '../site'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const prefix = ru ? '/ru' : ''
const title = ru ? 'Манифест' : 'Manifesto'
const artwork = '/assets/studio/manifesto/'
const evidence = {
  principles: { ru: 'Интерактивная 3D-комната', en: 'Interactive 3D room' },
  innovation: { ru: 'Печатная открытка + AR', en: 'Printed postcard + AR' },
  motion: { ru: 'Независимый CG-этюд LA6', en: 'Independent LA6 CG study' },
  technology: { ru: 'Сайт студии интерьеров', en: 'Interior design website' },
} as const
</script>

<template>
  <SitePage
    :lang="lang"
    path="/manifesto"
    :title="title + ' — LA6'"
    :description="
      ru
        ? 'Как мы работаем со светом, движением и выбором зрителя. Четыре принципа LA6 на примерах наших проектов.'
        : 'Light, movement and the role of the viewer. Four principles behind our work at LA6.'
    "
    :og-image="{ path: artwork + 'manifesto-hero.webp', alt: title }"
    :page-critical="manifestoCss"
  >
    <section id="manifesto" class="manifesto-hall" aria-labelledby="hall-title">
      <div class="manifesto-mark-media">
        <picture>
          <img
            :src="artwork + 'manifesto-hero.webp'"
            width="1672"
            height="941"
            fetchpriority="high"
            decoding="async"
            :alt="
              ru
                ? 'Прозрачная скульптура с тонкими органическими нитями в тёмном пространстве.'
                : 'A translucent sculpture with delicate organic filaments in a dark space.'
            "
          />
        </picture>
      </div>
      <div class="manifesto-intro">
        <p class="manifesto-label manifesto-cue">{{ ru ? 'Манифест LA6' : 'LA6 Manifesto' }}</p>
        <h1 id="hall-title" data-letter-reveal>
          <span>{{ ru ? 'Свет ведёт ' : 'Light guides ' }}</span>
          <span>{{ ru ? 'взгляд.' : 'the eye.' }}</span>
        </h1>
        <a class="service-step manifesto-step" href="#values">
          {{ ru ? 'Четыре принципа' : 'Four principles' }} <StudioIcon name="next" />
        </a>
      </div>
    </section>

    <section class="manifesto-values" id="values" aria-labelledby="values-title">
      <div class="values-note">
        <h2 id="values-title" data-reveal>{{ ru ? 'Как мы работаем' : 'How we work' }}</h2>
        <a data-reveal="action" id="contact" class="service-step" :href="prefix + '/contact'">
          {{ ru ? 'Обсудить проект' : 'Discuss a project' }} <StudioIcon name="open" />
        </a>
      </div>
      <div class="values-heading" data-reveal="copy">
        <nav
          class="manifesto-score uk-slider-nav"
          :aria-label="ru ? 'Четыре принципа' : 'Four principles'"
        >
          <span v-for="(p, i) in manifestoPrinciples" :key="p.id" :uk-slider-item="i"
            ><a :href="'#' + p.id" :aria-label="p.title[lang]"
              ><small aria-hidden="true">0{{ i + 1 }}</small> {{ p.title[lang] }}</a
            ></span
          >
        </nav>
        <div class="panel-nav">
          <button
            type="button"
            uk-slider-item="previous"
            :aria-label="ru ? 'Предыдущий принцип' : 'Previous principle'"
          >
            <StudioIcon name="previous" />
          </button>
          <span aria-hidden="true"><b data-panel-number>01</b> / 04</span>
          <button
            type="button"
            uk-slider-item="next"
            :aria-label="ru ? 'Следующий принцип' : 'Next principle'"
          >
            <StudioIcon name="next" />
          </button>
        </div>
      </div>

      <div class="uk-slider-container">
        <div class="uk-slider-items">
          <article
            v-for="(p, i) in manifestoPrinciples"
            :id="p.id"
            :key="p.id"
            class="principle uk-panel"
            :aria-labelledby="p.id + '-title'"
          >
            <div class="principle-media">
              <input
                :id="p.id + '-detail'"
                class="jlz-visually-hidden"
                type="checkbox"
                :aria-label="p.near[lang] + ' · ' + p.project"
              />
              <div class="principle-frames">
                <picture v-if="p.id === 'principles'">
                  <source
                    media="(min-width: 640px)"
                    :srcset="
                      artwork + 'ensemble-small.webp 640w, ' + artwork + 'ensemble.webp 1440w'
                    "
                    sizes="40vw"
                  />
                  <img :src="p.image" width="600" height="600" loading="lazy" :alt="p.alt[lang]" />
                </picture>
                <picture v-else-if="p.id === 'motion'">
                  <img :src="p.image" width="480" height="276" loading="lazy" :alt="p.alt[lang]" />
                </picture>
                <picture v-else-if="p.id === 'technology'">
                  <img :src="p.image" width="780" height="1276" loading="lazy" :alt="p.alt[lang]" />
                </picture>
                <picture v-else>
                  <img
                    :src="p.image"
                    :srcset="caseImageSrcset(p.image)"
                    sizes="(min-width: 840px) 40vw, 66vw"
                    width="1440"
                    height="810"
                    :alt="p.alt[lang]"
                    loading="lazy"
                  />
                </picture>
                <picture>
                  <img
                    v-if="p.id === 'principles'"
                    :src="artwork + 'portrait.webp'"
                    :srcset="
                      artwork + 'portrait-small.webp 480w, ' + artwork + 'portrait.webp 1080w'
                    "
                    sizes="(min-width: 800px) 36vw, 64vw"
                    width="1080"
                    height="1280"
                    loading="lazy"
                    :alt="ru ? 'Дзинка крупным планом' : 'A close-up of Dzinka'"
                  />
                  <img
                    v-else-if="p.id === 'innovation'"
                    src="/assets/projects/mospal/ar-scene-720.webp"
                    width="720"
                    height="540"
                    loading="lazy"
                    :alt="
                      ru
                        ? 'Телевизор с раскрывшимися цветами'
                        : 'A television with flowers in bloom'
                    "
                  />
                  <img
                    v-else-if="p.id === 'technology'"
                    src="/assets/projects/art-concept/apartment-780.webp"
                    width="780"
                    height="1276"
                    loading="lazy"
                    :alt="
                      ru
                        ? 'Фотография кухни в квартире площадью 70 м² после ремонта'
                        : 'A photograph of the finished kitchen in a 70 m² apartment'
                    "
                  />
                  <img
                    v-else
                    src="/assets/projects/porsche-718-spyder/study-5.webp"
                    width="480"
                    height="276"
                    :alt="
                      ru
                        ? 'Porsche 718 Spyder с включёнными фарами, вид спереди'
                        : 'A head-on view of the Porsche 718 Spyder with its headlights on'
                    "
                    loading="lazy"
                  />
                </picture>
              </div>
              <label :for="p.id + '-detail'" class="principle-cut">
                <span><StudioIcon name="previous" />{{ p.near[lang] }}</span>
                <span>{{ p.wide[lang] }}<StudioIcon name="next" /></span>
              </label>
            </div>
            <div class="principle-copy">
              <p class="manifesto-label manifesto-cue">
                <span aria-hidden="true">0{{ i + 1 }} / </span>{{ evidence[p.id][lang] }}
              </p>
              <h3 :id="p.id + '-title'">{{ p.headline[lang] }}</h3>
              <p>{{ p.copy[lang] }}</p>
              <a class="service-step" :id="p.id + '-case'" :href="prefix + p.href"
                >{{ p.project }} <StudioIcon name="open"
              /></a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <template #styles>
      <link rel="stylesheet" href="/src/styles/manifesto-chapters.less" />
    </template>
    <template #footer>
      <RoomLinks
        :companion="{
          href: prefix + '/services',
          label: ru ? 'Чем занимаемся' : 'What we do',
          title: ru ? 'Услуги' : 'Services',
        }"
        :next="{
          href: prefix + '/blog',
          label: ru ? 'Как работаем' : 'How we work',
          title: ru ? 'Журнал' : 'Journal',
          image: '/assets/studio/portal-640.webp',
        }"
      />
    </template>
    <script type="module" src="/src/islands/manifesto-slider.js"></script>
    <script type="module" src="/src/islands/link-return.ts"></script>
  </SitePage>
</template>
