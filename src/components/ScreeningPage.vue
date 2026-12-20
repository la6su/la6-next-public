<script setup lang="ts">
import StudioIcon from './StudioIcon.vue'
import { projectRoom } from '../project-room'
import { caseThumbnail } from '../cases'
import { homeWorks } from '../homeWorks'
import { uiLabels, type Lang } from '../site'
const { lang, gallery } = defineProps<{ lang: Lang; gallery: boolean }>()
const ru = lang === 'ru'
const fullscreen = ru ? 'На весь экран' : 'Full screen'
const indexLabel = ru ? 'Индекс работ' : 'Work index'
const reelLabel = ru ? 'Шоурил' : 'Showreel'
const first = homeWorks[0]!.id
</script>
<template>
  <main
    id="screening"
    data-texture="/assets/studio/portal-1600.webp"
    :data-default="gallery ? first : 'reel'"
  >
    <span id="works"></span>
    <span id="afterlight"></span>
    <div id="scene" aria-hidden="true"></div>
    <div class="scene-loader" role="status">
      <svg class="scene-loader-mark" viewBox="8 4 35 38" aria-hidden="true">
        <defs>
          <path
            id="scene-loader-step"
            fill-rule="evenodd"
            d="M8 13h5V8h5V4h16v5h5v5h4v19h-5v5h-5v4H16v-5h-5v-5H8zm10 4v12h4v4h7v-4h4V16h-4v-3h-8v4z"
          />
        </defs>
        <use class="scene-loader-echo scene-loader-echo-l" href="#scene-loader-step" x="-1" />
        <use class="scene-loader-echo scene-loader-echo-r" href="#scene-loader-step" x="1" />
        <use href="#scene-loader-step" />
      </svg>
      <span class="scene-loader-note">{{ ru ? 'Готовим зал' : 'Preparing the room' }}</span>
    </div>
    <section
      id="reel"
      class="room-state reel"
      :data-default="!gallery || undefined"
      :aria-label="reelLabel"
    >
      <div class="reel-caption">
        <div class="reel-intro">
          <h1 class="reel-title">{{ ru ? 'Цифровое. Живое.' : 'Digital. Alive.' }}</h1>
          <p>
            {{ ru ? 'Сайты, 3D и дополненная реальность' : 'Websites, 3D and augmented reality' }}
          </p>
        </div>
        <div class="reel-controls">
          <button id="film-control" class="service-step" type="button" aria-controls="studio-film">
            <span data-film-label>{{ ru ? 'Смотреть шоурил' : 'Play showreel' }}</span>
            <StudioIcon name="play" class="play-icon" width="16" height="16" />
            <StudioIcon name="pause" class="pause-icon" width="16" height="16" />
          </button>
          <button
            hidden
            id="film-fullscreen"
            type="button"
            aria-controls="studio-film"
            :aria-label="fullscreen"
            :title="fullscreen"
          >
            <StudioIcon name="open" width="18" height="18" />
            <span>{{ fullscreen }}</span>
          </button>
          <details class="reel-native">
            <summary class="reel-native__summary" aria-controls="studio-film">
              <span class="service-step reel-native__play">
                {{ ru ? 'Смотреть шоурил' : 'Play showreel' }}
                <StudioIcon name="play" width="16" height="16" />
              </span>
              <span class="service-step reel-native__close">
                {{ ru ? 'Закрыть' : 'Close' }}
                <StudioIcon name="close" />
              </span>
            </summary>
            <video
              id="studio-film"
              controls
              playsinline
              muted
              loop
              preload="none"
              poster="/assets/studio/screening-idle.webp"
              src="/assets/studio/la6-reel-landscape-02.mp4?v=porsche"
              :aria-label="reelLabel"
            ></video>
          </details>
          <a class="room-action reel-next" :href="'#' + first">
            {{ ru ? 'К работам' : 'Explore works' }}
            <StudioIcon name="next" width="20" height="20" />
          </a>
        </div>
      </div>
    </section>
    <section
      v-for="(work, i) in homeWorks"
      :id="work.id"
      :key="work.id"
      class="room-state gallery"
      :data-panorama-aspect="work.panorama.width / work.panorama.height"
      :data-panorama-scale="work.panorama.panoramaScale"
      :data-panorama-image="work.panorama.src"
      :data-shared-cover="
        work.panorama.src === work.hero.src && work.hero.fit === 'contain' ? '' : undefined
      "
      :style="{
        '--panorama': 'url(' + work.panorama.src + ')',
        '--ratio': work.panorama.width / work.panorama.height,
      }"
      :data-first="i === 0 || undefined"
      :data-default="(gallery && i === 0) || undefined"
      :aria-labelledby="'title-' + work.id"
    >
      <div class="work-caption">
        <p>
          {{ work.index }} <span aria-hidden="true"></span>
          {{ work.galleryCaption.subject[lang] }}
        </p>
        <h2 :id="'title-' + work.id">
          <a
            data-case
            :id="'case-title-' + work.id"
            :href="projectRoom(work.id, lang).href"
            :aria-label="work.title"
          >
            {{ work.title }}
          </a>
        </h2>
        <div class="work-role">{{ work.galleryCaption.role[lang] }}</div>
        <a
          class="room-action"
          data-case
          :id="'case-enter-' + work.id"
          :href="projectRoom(work.id, lang).href"
          >{{ uiLabels.openCase[lang] }} <StudioIcon name="next" width="20" height="20"
        /></a>
      </div>
      <div class="work-arrows">
        <button
          class="index-trigger"
          type="button"
          popovertarget="work-index"
          :aria-label="indexLabel"
          :title="indexLabel"
        >
          <StudioIcon name="index" width="18" height="18" />
        </button>
        <a
          v-if="i > 0"
          :href="'#' + homeWorks[i - 1]!.id"
          :aria-label="ru ? 'Предыдущая работа' : 'Previous work'"
          ><StudioIcon name="previous" width="20" height="20"
        /></a>
        <a
          v-if="i < homeWorks.length - 1"
          :href="'#' + homeWorks[i + 1]!.id"
          :aria-label="ru ? 'Следующая работа' : 'Next work'"
          ><StudioIcon name="next" width="20" height="20"
        /></a>
      </div>
    </section>
    <nav id="work-index" popover aria-labelledby="index-title">
      <div class="index-heading">
        <h2 id="index-title"><StudioIcon name="index" width="20" height="20" />{{ indexLabel }}</h2>
        <button
          type="button"
          popovertarget="work-index"
          popovertargetaction="hide"
          :aria-label="ru ? 'Закрыть индекс' : 'Close work index'"
        >
          <StudioIcon name="close" width="20" height="20" />
        </button>
      </div>
      <ol>
        <li v-for="(work, n) in homeWorks" :key="work.id">
          <a
            :href="'#' + work.id"
            :data-index-work="work.id"
            :style="{ '--index-preview': 'url(' + caseThumbnail(work.id) + ')' }"
          >
            <small aria-hidden="true">{{ String(n + 1).padStart(2, '0') }}</small>
            {{ work.title }}
            <small>{{ work.category[lang] }}</small>
          </a>
        </li>
      </ol>
    </nav>
  </main>
</template>
