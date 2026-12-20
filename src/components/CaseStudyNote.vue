<script setup lang="ts">
import type { Lang } from '../site'
import targetScript from '../scripts/map-target.js?raw'
import CaseChapter from './CaseChapter.vue'
import StudioIcon from './StudioIcon.vue'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const base = '/assets/projects/embroidered-map-chuvashia'
const arUrl = 'https://marma.pro/spief/map/' + (ru ? '' : '?lang=en')
const arQr = base + '/try-ar-qr' + (ru ? '' : '-en') + '.png'
const targetSrc = base + '/volga-target.webp'
const target = {
  class: 'map-ar-target',
  width: 638,
  height: 641,
  decoding: 'async',
  alt: ru
    ? 'Фрагмент вышитой карты для наведения камеры. Жёлтый участок Чувашии с гербом находится слева вверху.'
    : 'Embroidered map camera target. The yellow Chuvashia patch with its coat of arms is at the upper left.',
} as const
const film = base + '/chuvashia-' + lang
</script>

<template>
  <article class="map-case">
    <CaseChapter
      id="try-ar"
      :title="ru ? 'Карта в AR' : 'The map in AR'"
      :copy="
        ru
          ? 'Камера распознаёт вышивку и показывает гербы регионов. Чувашия — жёлтый фрагмент слева вверху.'
          : 'The camera recognises the embroidery and reveals the regional coats of arms. Look for Chuvashia in yellow at the top left.'
      "
    >
      <template #actions>
        <div class="map-ar-scan" data-reveal="copy">
          <p class="map-ar-hint map-ar-desktop">
            {{
              ru
                ? 'Сканируйте код телефоном. Разрешите доступ к камере и наведите её на вышивку справа.'
                : 'Scan the code with your phone. Allow camera access and point it at the embroidery on the right.'
            }}
          </p>
          <p class="map-ar-hint map-ar-mobile">
            {{
              ru
                ? 'Откройте AR и разрешите доступ к камере. Наведите её на вышивку в музее или на этот фрагмент на другом экране.'
                : 'Open AR and allow camera access. Point it at the embroidery in the museum or at this fragment on another screen.'
            }}
          </p>
          <img
            class="map-ar-qr map-ar-desktop"
            :src="arQr"
            width="148"
            height="148"
            loading="lazy"
            :alt="ru ? 'QR-код для запуска AR-карты MARMA' : 'QR code to launch the MARMA AR map'"
          />
        </div>
        <a class="map-ar-action service-step" data-reveal="action" :href="arUrl">
          {{ ru ? 'Открыть AR' : 'Open AR' }} <StudioIcon name="open" />
        </a>
        <a
          class="map-ar-full uk-button uk-button-text"
          data-reveal="action"
          :href="base + '/spief-1920.webp'"
        >
          {{ ru ? 'Вся вышивка' : 'Full embroidery' }} <StudioIcon name="open" />
        </a>
      </template>
      <img v-bind="target" data-chapter-preview :data-src="targetSrc" hidden />
      <noscript><img v-bind="target" :src="targetSrc" /></noscript>
    </CaseChapter>
    <CaseChapter
      id="details"
      :title="ru ? 'Фильм о Чувашии' : 'Chuvashia on film'"
      :copy="
        ru
          ? 'Нажмите на герб Чувашии в AR, чтобы открыть фильм о республике. Здесь его можно посмотреть без камеры.'
          : 'Tap the Chuvashia coat of arms in AR to open the film about the region. You can also watch it here without a camera.'
      "
    >
      <template #actions>
        <a class="map-ar-back uk-button uk-button-text" data-reveal="action" href="#try-ar">
          <img
            class="map-ar-crest"
            :src="base + '/region-24.png'"
            width="54"
            height="54"
            loading="lazy"
            decoding="async"
            alt=""
          />
          {{ ru ? 'К карте' : 'Back to map' }} <StudioIcon name="next" />
        </a>
      </template>
      <a
        id="region-film"
        class="map-ar-film"
        :href="film + '.mp4'"
        :data-showreel-trigger="ru ? 'Фильм о Чувашии' : 'Chuvashia on film'"
      >
        <img
          v-for="still in ['accordion', 'harvest']"
          :key="still"
          class="map-ar-still"
          :data-src="base + '/film-' + still + '.webp'"
          width="324"
          height="576"
          loading="lazy"
          decoding="async"
          fetchpriority="low"
          alt=""
        />
        <img
          data-chapter-preview
          class="map-ar-poster"
          :src="film + '.webp'"
          width="450"
          height="800"
          loading="lazy"
          decoding="async"
          alt=""
        />
        <span class="service-step map-ar-film-label" data-reveal>
          <StudioIcon name="play" />
          {{ ru ? 'Смотреть' : 'Play' }} · <time datetime="PT41S">0:41</time>
        </span>
      </a>
      <script v-html="targetScript"></script>
    </CaseChapter>
  </article>
</template>
