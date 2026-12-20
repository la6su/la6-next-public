<script setup lang="ts">
import CaseChapter from './CaseChapter.vue'
import StudioIcon from './StudioIcon.vue'
import { cases, caseImageSrcset } from '../cases'
import type { Lang } from '../site'

const { lang } = defineProps<{ lang: Lang }>()
const project = cases.mospal
const visual = project.visual!
const film = project.film!
const ru = lang === 'ru'
const base = '/assets/projects/mospal/'
const shops = [
  { url: project.storefronts![0]!, id: 'mospal', name: ru ? 'Московский палисадник' : 'Mospal' },
  { url: project.storefronts![1]!, id: 'tsvetvill', name: 'Tsvetvill' },
]
const views = [
  {
    id: 'home',
    label: ru ? 'Главные страницы' : 'Homepages',
    path: '',
    alt: ru ? 'Главная страница' : 'Homepage',
  },
  {
    id: 'shop',
    label: ru ? 'Один букет' : 'Same bouquet',
    path: 'product/hydrangeas/',
    alt: ru ? 'Букет «Облако гортензий»' : 'Hydrangea Cloud bouquet',
  },
]
const enlargeLabel = ru ? 'Увеличить открытку' : 'Enlarge postcard'
</script>

<template>
  <article class="mospal-case">
    <CaseChapter
      id="shops"
      class="case-chapter--wide mospal-shops"
      :title="ru ? 'Две витрины' : 'Two shops'"
      :copy="
        ru
          ? 'Мы разработали концепцию, дизайн и сайт «Московского палисадника». Главную оформили как открытку. Обе витрины берут фото и цену «Облака гортензий» из одной карточки WooCommerce.'
          : 'We designed and built Mospal’s online shop, giving the homepage the look of a greeting card. Mospal and Tsvetvill both use the same WooCommerce entry for the photos and price of Hydrangea Cloud.'
      "
    >
      <template #actions>
        <fieldset
          class="mospal-views"
          data-reveal="action"
          :aria-label="ru ? 'Сравнить витрины' : 'Compare storefronts'"
        >
          <label v-for="view in views" :key="view.id">
            <input
              class="jlz-visually-hidden"
              type="radio"
              name="storefront"
              :value="view.id"
              :checked="view.id === 'home'"
            />
            <span>{{ view.label }}</span>
          </label>
        </fieldset>
      </template>
      <div v-for="view in views" :key="view.id" class="mospal-diptych">
        <a
          v-for="shop in shops"
          :key="shop.id"
          class="mospal-shop"
          :href="shop.url + view.path"
          target="_blank"
          rel="noopener noreferrer"
        >
          <picture>
            <source
              media="(min-width: 48rem)"
              :srcset="base + view.id + '-' + shop.id + '.webp?v=2'"
              width="1280"
              height="862"
            />
            <img
              :src="base + view.id + '-' + shop.id + '-585.webp'"
              width="585"
              height="1500"
              loading="lazy"
              decoding="async"
              :alt="shop.name + ' · ' + view.alt"
            />
          </picture>
          <span class="mospal-label">{{ shop.id }}.ru <StudioIcon name="open" /></span>
        </a>
      </div>
    </CaseChapter>

    <CaseChapter
      id="details"
      class="mospal-card"
      :title="visual.caption[lang]"
      :copy="visual.description[lang]"
    >
      <template #actions>
        <a
          class="uk-button uk-button-text mospal-label"
          data-reveal="action"
          href="https://mospal.ru/ar-page/"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ ru ? 'Открытка на сайте Mospal' : 'The card on Mospal' }} <StudioIcon name="open" />
        </a>
      </template>
      <a
        class="mospal-postcard"
        :href="visual.cover"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="enlargeLabel"
      >
        <img
          :src="visual.cover"
          :srcset="caseImageSrcset(visual.cover)"
          sizes="(min-width: 96rem) clamp(880px, 52vw, 1320px), (min-width: 48rem) 58vw, 100vw"
          width="1440"
          height="811"
          loading="lazy"
          decoding="async"
          :alt="visual.alt[lang]"
        />
        <span class="mospal-label">{{ enlargeLabel }} <StudioIcon name="open" /></span>
      </a>
    </CaseChapter>

    <CaseChapter
      id="ar-scene"
      class="mospal-scene case-chapter--reverse"
      :title="ru ? '3D-сцена' : '3D scene'"
      :copy="
        ru
          ? 'Мы привязали 3D-телевизор к рисунку на открытке. Получатель сканирует QR-код и наводит камеру на цветы. На экране появляется личное поздравление. Для демо мы взяли фото того же букета.'
          : 'We anchored a 3D TV to the illustration on the card. The recipient scans the QR code and points the camera at the flowers to see the sender’s greeting on the TV. Our demo uses a photo of the same bouquet.'
      "
    >
      <a class="mospal-film" :href="film.src" :data-showreel-trigger="film.title[lang]">
        <img
          data-chapter-preview
          :src="base + 'ar-scene-1440.webp'"
          :srcset="base + 'ar-scene-720.webp 720w, ' + base + 'ar-scene-1440.webp 1440w'"
          sizes="(min-width: 48rem) min(58vw, 88svh), 100vw"
          width="1440"
          height="1080"
          loading="lazy"
          decoding="async"
          :alt="
            ru
              ? 'В демонстрации на экране телевизора фотография «Облака гортензий» из каталога'
              : 'In the demo the TV shows a catalogue photo of the Hydrangea Cloud bouquet'
          "
        />
        <span class="service-step" data-reveal
          ><StudioIcon name="play" />{{ ru ? 'Смотреть демо' : 'Play demo' }} ·
          <time datetime="PT8S">0:08</time></span
        >
      </a>
    </CaseChapter>
  </article>
</template>
