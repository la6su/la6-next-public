<script setup lang="ts">
import StudioIcon from './StudioIcon.vue'
import CaseChapter from './CaseChapter.vue'
import { cases } from '../cases'
import type { Lang } from '../site'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const project = cases['art-concept']
const base = '/assets/projects/art-concept/'
const examples = [
  {
    id: 'home-office',
    label: ru ? 'Дизайн-проект' : 'Design',
    title: ru ? 'Хоум-офис' : 'Home office',
    href: 'https://artconcept21.ru/portfolio/design/dizajn-home-office/',
    alt: ru
      ? 'Визуализации домашнего офиса на сайте Art Concept'
      : 'Home office renderings on the Art Concept website',
  },
  {
    id: 'apartment',
    label: ru ? 'Готовый объект' : 'Completed interior',
    title: ru ? 'Квартира 70\u00a0м²' : '70\u00a0m² apartment',
    href: 'https://artconcept21.ru/portfolio/gotovye-obekty/realizovannyy-proyekt-kvartiry-70-m%c2%b2/',
    alt: ru ? 'Галерея фотографий квартиры после ремонта' : 'Photographs of the finished apartment',
  },
]
</script>

<template>
  <article class="art-case">
    <CaseChapter
      id="studio-site"
      class="art-case-site"
      :title="ru ? 'Сайт студии' : 'Studio website'"
      :copy="
        ru
          ? 'Спроектировали и разработали сайт Art Concept. Запросить консультацию можно прямо со страницы интерьера.'
          : 'We designed and built the Art Concept website. Visitors can request a consultation from any project page.'
      "
    >
      <template #actions>
        <a class="uk-button uk-button-text" data-reveal="action" :href="project.url"
          >artconcept21.ru <StudioIcon name="open"
        /></a>
      </template>
      <div class="art-site-edition">
        <a
          :href="project.url"
          :aria-label="ru ? 'Открыть сайт Art Concept' : 'Open the Art Concept website'"
        >
          <picture>
            <source
              media="(min-width: 48rem)"
              :srcset="
                base + 'site-desktop-960.webp 960w, ' + base + 'site-desktop-1440.webp 1440w'
              "
              sizes="(min-width: 96rem) clamp(690px, 40vw, 1024px), 45vw"
              width="1440"
              height="900"
            />
            <img
              :src="base + 'site-mobile-390.webp'"
              :srcset="
                base +
                'site-mobile-200.webp 200w, ' +
                base +
                'site-mobile-390.webp 390w, ' +
                base +
                'site-mobile-780.webp 780w'
              "
              sizes="(min-width: 36rem) 252px, min(70vw, 18rem, 36svh)"
              width="390"
              height="844"
              loading="lazy"
              :alt="ru ? 'Первый экран сайта студии' : 'Art Concept homepage'"
            />
          </picture>
        </a>
        <a
          href="https://artconcept21.ru/category/portfolio/"
          :aria-label="ru ? 'Открыть портфолио Art Concept' : 'Open the Art Concept portfolio'"
        >
          <img
            :src="base + 'site-works-390.webp'"
            :srcset="base + 'site-works-390.webp 390w, ' + base + 'site-works-780.webp 780w'"
            sizes="(min-width: 48rem) min(12vw, 280px), (min-width: 36rem) 252px, min(70vw, 18rem, 36svh)"
            width="390"
            height="844"
            loading="lazy"
            :alt="
              ru
                ? 'Подборка работ на главной странице. Дизайн офиса ЭЛЕКОМ'
                : 'Featured work on the homepage. ELEKOM office design'
            "
          />
        </a>
      </div>
    </CaseChapter>

    <CaseChapter
      id="details"
      class="art-portfolio case-chapter--reverse"
      :title="ru ? 'Портфолио' : 'Portfolio'"
      :copy="
        ru
          ? 'Визуализации и фотографии после ремонта вынесли в разные разделы. Здесь — дизайн домашнего офиса и готовая квартира площадью 70\u00a0м².'
          : 'We separated renderings from photographs of finished interiors. The examples here are a home office design and a completed 70\u00a0m² apartment.'
      "
    >
      <template #actions>
        <fieldset class="art-examples" data-reveal="action">
          <legend class="jlz-visually-hidden">
            {{ ru ? 'Пример страницы проекта' : 'Sample project page' }}
          </legend>
          <label v-for="(example, index) in examples" :key="example.id">
            <input
              class="jlz-visually-hidden"
              type="radio"
              name="art-example"
              :value="example.id"
              :checked="index === 0"
            />
            <span>{{ example.label }}</span>
          </label>
        </fieldset>
      </template>
      <a v-for="example in examples" :key="example.id" :href="example.href" class="art-example">
        <picture>
          <source
            media="(min-width: 48rem)"
            :srcset="base + example.id + '-1920.webp'"
            width="1920"
            height="1410"
          />
          <img
            :src="base + example.id + '-780.webp'"
            width="780"
            height="1276"
            loading="lazy"
            decoding="async"
            :alt="example.alt"
          />
        </picture>
        <span>{{ example.title }} <StudioIcon name="open" /></span>
      </a>
    </CaseChapter>

    <CaseChapter
      id="campaign-film"
      class="art-spot"
      :title="ru ? 'Новогодний ролик' : 'New Year film'"
      :copy="
        ru
          ? 'В открытке Art Concept пустая комната превращается в гостиную. Переход между сценами спрятан в отражении ёлочного шара.'
          : 'An empty room becomes a furnished home in this holiday greeting for Art Concept. A reflection in a glass ornament links the two scenes.'
      "
    >
      <a
        class="art-film"
        :href="base + 'art-concept-spot.mp4?v=2027'"
        :data-showreel-trigger="ru ? 'Art Concept · Новый год 2027' : 'Art Concept · New Year 2027'"
        :aria-label="
          ru
            ? 'Смотреть новогодний ролик Art Concept, 15 секунд'
            : 'Play the Art Concept New Year film, 15 seconds'
        "
      >
        <img :src="base + 'glass-ball.webp'" width="416" height="740" loading="lazy" alt="" />
        <img
          data-chapter-preview
          :src="base + 'art-concept-spot.webp?v=2027'"
          width="720"
          height="1280"
          loading="lazy"
          :alt="
            ru
              ? 'Гостиная с ёлкой и бордовым креслом'
              : 'Christmas tree and a burgundy armchair in the living room'
          "
        />
        <img :src="base + 'tree.webp'" width="416" height="740" loading="lazy" alt="" />
        <span class="service-step" data-reveal
          ><StudioIcon name="play" />{{ ru ? 'Смотреть' : 'Play' }} ·
          <time datetime="PT15S">0:15</time></span
        >
      </a>
    </CaseChapter>
  </article>
</template>
