<script setup lang="ts">
import { cases } from '../cases'
import CaseChapter from './CaseChapter.vue'
import CaseScrub from './CaseScrub.vue'
import StudioIcon from './StudioIcon.vue'
import type { Lang } from '../site'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const assets = '/assets/projects/regionzhilstroy/'
const film = cases.regionzhilstroy.film
const mark = assets + 'studio-wordmark.svg#'
const facades = [
  {
    file: 'office-original',
    label: ru ? 'До ребрендинга' : 'Before the rebrand',
    alt: ru
      ? 'Синяя вывеска над окнами офиса на светлом фризе'
      : 'Blue lettering across the pale office fascia',
  },
  {
    file: 'office-design',
    label: ru ? 'Проект вывески' : 'Proposed signage',
    alt: ru
      ? 'Тот же фасад с новым знаком крана и светлыми буквами на графитовом фризе'
      : 'The same facade with the new crane symbol and light lettering on charcoal',
  },
]

const chapters = [
  {
    id: 'handover',
    title: ru ? 'От знака до ключей' : 'From logo to keyring',
    copy: ru
      ? 'Для ЖК «Жар-Птица» мы создали отдельный знак. В комплекте для новосёлов птица стала брелоком, а дома с логотипа застройщика превратились в ключницу.'
      : 'We designed a separate mark for the Firebird residences. In the welcome kit, the bird became a keyring and the two buildings from the developer’s logo became a key rack.',
    label: ru ? 'Развороты брендбука' : 'Brand guidelines',
    views: [
      {
        file: '20',
        label: ru ? 'Знаки' : 'Logos',
        alt: ru
          ? 'Логотип компании и знак жилого комплекса «Жар-Птица»'
          : 'The company logo and the Firebird development mark',
      },
      {
        file: '40',
        label: ru ? 'Кот' : 'Cat',
        alt: ru
          ? 'Маскот на диване дома и в каске на стройке'
          : 'The mascot at home on the sofa and in a hard hat on site',
      },
      {
        file: '34',
        label: ru ? 'Реклама' : 'Campaign',
        alt: ru
          ? '«Во двор играть. Дома отдыхать». Рекламный щит и публикации в соцсетях'
          : '“Play outside. Rest at home.” Billboard and social posts',
      },
      {
        file: '52',
        label: ru ? 'Ключи' : 'Keys',
        alt: ru
          ? 'Брелок в форме жар-птицы и настенная ключница в форме двух домов'
          : 'A firebird keyring and a wall-mounted key rack shaped like two buildings',
      },
    ],
  },
  {
    id: 'residences',
    title: ru ? 'Выбор квартиры' : 'Finding a home',
    copy: ru
      ? 'Мы объединили квартиры разных ЖК в одном каталоге. По фильтру «Окна на две стороны» можно сравнить варианты в нескольких домах и открыть план с мебелью.'
      : 'We brought floor plans from different developments into one search. Buyers can filter for windows on two sides, compare homes across buildings and see how furniture fits.',
    label: ru ? 'Экраны сайта застройщика' : 'Developer website screens',
    views: [
      {
        file: 'home',
        label: ru ? 'Главная' : 'Home',
        alt: ru
          ? 'Главная страница Регионжилстроя с переходом к подбору квартир'
          : 'Developer homepage with a shortcut to the apartment finder',
      },
      {
        file: 'windows',
        label: ru ? 'Подбор' : 'Search',
        alt: ru
          ? 'Планировки из разных жилых комплексов по фильтру «Окна на две стороны»'
          : 'Results for dual-aspect apartments from different developments',
      },
      {
        file: 'flat',
        label: ru ? 'План 2А' : 'Plan 2A',
        alt: ru
          ? 'ЖК «Жар-Птица». План квартиры 2А с мебелью и площадями комнат'
          : 'Firebird apartment 2A with furniture and room dimensions',
      },
    ],
  },
  {
    id: 'firebird',
    title: ru ? 'Вход через окно' : 'Through the window',
    copy: ru
      ? 'На сайте «Жар-Птицы» дом можно увидеть днём и вечером. Для квартиры 2А мы связали подсвеченное окно на фасаде с панорамой кухни от Art Concept.'
      : 'The Firebird page shows the building by day and at dusk. We linked the facade to a panorama of the kitchen in 2A by Art Concept. Select the ground-floor apartment and step inside through the lit window.',
    label: ru ? 'Освещение фасада «Жар-Птицы»' : 'Firebird facade lighting',
    views: [
      {
        file: 'day',
        label: ru ? 'День' : 'Day',
        alt: ru
          ? 'Страница «Жар-Птицы» с фасадом при дневном свете'
          : 'Firebird website with the facade in daylight',
      },
      {
        file: 'evening',
        label: ru ? 'Вечер' : 'Dusk',
        alt: ru
          ? 'Тот же ракурс вечером с подсветкой окон и простенков'
          : 'The same view at dusk with the windows and brickwork lit up',
      },
    ],
  },
]
</script>

<template>
  <article class="rjs-case">
    <CaseChapter
      id="details"
      :title="ru ? 'Кран и два дома' : 'A crane and two buildings'"
      :copy="
        ru
          ? 'Мы сохранили башенный кран со старой вывески. Вместо детального чертежа под стрелой теперь два дома и четыре окна. Новый знак примерили на фасаде офиса.'
          : 'We kept the tower crane from the old sign and simplified the skyline to two buildings and four windows. We tested the new lettering at street level on a photograph of the office.'
      "
    >
      <template #actions>
        <svg
          class="rjs-mark"
          viewBox="0 0 386.631 289.2"
          role="img"
          :aria-label="ru ? 'Знак Регионжилстроя' : 'Regionzhilstroy symbol'"
        >
          <g>
            <use :href="mark + 'near-building'" />
            <use :href="mark + 'tall-building'" />
            <use :href="mark + 'four-windows'" />
            <use :href="mark + 'crane-mast'" />
            <use :href="mark + 'crane-boom'" />
            <use :href="mark + 'crane-tip'" />
          </g>
          <use :href="mark + 'orange-square'" />
        </svg>
      </template>
      <CaseScrub class="rjs-pair" :value="36" :label="ru ? 'Сравнить вывески' : 'Compare signs'">
        <figure v-for="view in facades" :key="view.file">
          <img
            :src="assets + view.file + '-480.webp'"
            :srcset="
              assets + view.file + '-480.webp 480w, ' + assets + view.file + '-960.webp 960w'
            "
            sizes="(min-width: 90rem) 820px, (min-width: 48rem) 55vw, 94vw"
            width="960"
            height="720"
            loading="lazy"
            :alt="view.alt"
          />
          <figcaption>{{ view.label }}</figcaption>
        </figure>
      </CaseScrub>
    </CaseChapter>

    <CaseChapter
      v-for="chapter in chapters"
      :id="chapter.id"
      :key="chapter.id"
      :class="{ 'case-chapter--reverse': chapter.id === 'handover' || chapter.id === 'firebird' }"
      :title="chapter.title"
      :copy="chapter.copy"
    >
      <template v-if="chapter.id === 'firebird' && film" #actions>
        <a
          class="service-step"
          data-reveal="action"
          :href="film.src"
          :data-showreel-trigger="film.title[lang]"
        >
          <StudioIcon name="play" />{{ ru ? 'Смотреть тур' : 'Watch tour' }} ·
          <time datetime="PT18S">0:18</time>
        </a>
      </template>
      <fieldset class="rjs-views">
        <legend class="jlz-visually-hidden">{{ chapter.label }}</legend>
        <template v-for="(view, i) in chapter.views" :key="view.file">
          <label class="rjs-option" data-reveal>
            <input
              :id="'rjs-' + view.file"
              class="jlz-visually-hidden"
              type="radio"
              :name="chapter.id"
              :checked="i === 0"
            />
            <span>{{ view.label }}</span>
          </label>
          <figure v-if="chapter.id === 'handover'" class="rjs-frame">
            <div class="rjs-book" tabindex="0" role="group" :aria-label="view.alt">
              <img
                v-for="side in ['left', 'right']"
                :key="side"
                :src="assets + 'book-' + view.file + '.webp'"
                width="1840"
                height="1030"
                loading="lazy"
                alt=""
              />
            </div>
            <figcaption>{{ view.file }}–{{ Number(view.file) + 1 }} · {{ view.alt }}</figcaption>
          </figure>
          <div
            v-else
            class="rjs-frame"
            :class="chapter.id === 'residences' ? 'rjs-site' : 'rjs-light'"
          >
            <picture>
              <source
                media="(max-width: 35.99rem)"
                :srcset="assets + 'web-' + view.file + '-mobile.webp'"
                width="780"
                height="1688"
              />
              <img
                :src="assets + 'web-' + view.file + '-desktop.webp'"
                width="1440"
                height="900"
                loading="lazy"
                :alt="view.alt"
              />
            </picture>
            <img
              v-if="chapter.id === 'residences'"
              class="rjs-phone"
              :src="assets + 'web-' + view.file + '-mobile.webp'"
              width="780"
              height="1688"
              loading="lazy"
              :alt="ru ? 'Мобильная версия' : 'Mobile layout'"
            />
            <label v-else :for="i === 0 ? 'rjs-evening' : 'rjs-day'" aria-hidden="true"></label>
          </div>
        </template>
      </fieldset>
    </CaseChapter>
  </article>
</template>
