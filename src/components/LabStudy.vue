<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import RoomLinks from './RoomLinks.vue'
import StudioIcon from './StudioIcon.vue'
import { fps } from '../lab-media'
import { labStudies, studyOrder, type Study } from '../labPage'
import type { Lang } from '../site'
import julyStyle from '../styles/lab-july.less?inline'
import style from '../styles/lab-study.less?inline'

const { lang, study } = defineProps<{ lang: Lang; study: Study }>()
const ru = lang === 'ru'
const prefix = ru ? '/ru' : ''
const room = ru ? 'Лаборатория' : 'Lab'
const studies = labStudies(lang)
const current = studies[study]
const index = studyOrder.indexOf(study)
const nextId = studyOrder[index + 1] ?? studyOrder[0]
const next = studies[nextId]
const controlId =
  study === 'aperture' ? 'cloud-canvas' : study === 'july' ? 'july-scene' : 'lab-film'
const isFilm = 'film' in current
const dial =
  'film' in current
    ? { label: ru ? 'Кадр' : 'Frame', min: 1, max: current.frames, value: 1 }
    : study === 'july'
      ? { label: ru ? 'Сила марева' : 'Heat haze', min: 0, max: 100, value: 50 }
      : { label: ru ? 'Слои облаков' : 'Cloud layers', min: 1, max: 7, value: 7 }
const landscape = ru
  ? 'Июль в Чувашии. У остановки с красной мозаикой стоит шоссейный Colnago. За дорогой пасутся коровы, на лугу лежат копны сена.'
  : 'A July afternoon in Chuvashia. A Colnago road bike leans against a bus shelter with a red mosaic. Cows graze across the road among haystacks.'
</script>

<template>
  <SitePage
    :lang="lang"
    :path="'/lab/' + study"
    :title="current.title + ' — ' + room + ' — LA6'"
    :description="current.note"
    :og-image="
      'film' in current
        ? undefined
        : { path: current.poster, alt: 'portrait' in current ? landscape : current.title }
    "
    :page-critical="study === 'july' ? style + julyStyle : style"
  >
    <article class="lab-study" id="shader-lab" :data-study="study">
      <div
        class="lab-stage"
        :class="{ 'lab-stage-film': isFilm }"
        :style="{ '--print-name': 'lab-' + study }"
      >
        <header class="lab-intro">
          <div class="lab-label uk-flex uk-flex-middle">
            <a :href="prefix + '/lab'" class="lab-back"
              ><StudioIcon name="previous" /> {{ room }}</a
            >
            <span class="lab-counter"
              >0{{ index + 1 }} / 0{{ studyOrder.length
              }}<template v-if="'runtime' in current"> · {{ current.runtime }}</template></span
            >
          </div>
          <h1 id="study-title">{{ current.title }}</h1>
          <p id="study-caption" aria-live="polite">{{ current.caption }}</p>
        </header>
        <div class="lab-controls">
          <div class="lab-dial" hidden>
            <label for="lab-input">{{ dial.label }}</label>
            <span aria-hidden="true"
              ><b>{{ dial.value }}</b
              >{{ study === 'july' ? '%' : ' / ' + dial.max }}</span
            >
            <input
              id="lab-input"
              type="range"
              :min="dial.min"
              :max="dial.max"
              :value="dial.value"
              :aria-controls="controlId"
            />
          </div>
          <button
            hidden
            type="button"
            class="service-step"
            :id="study === 'aperture' ? 'cloud-toggle' : undefined"
            :class="{ 'july-toggle': study === 'july' }"
            :aria-controls="controlId"
            :data-lab-play="isFilm ? '' : undefined"
            :data-start="ru ? 'Запустить' : 'Start'"
            :data-play="ru ? 'Смотреть' : 'Watch'"
            :data-pause="ru ? 'Пауза' : 'Pause'"
            :data-resume="ru ? 'Продолжить' : 'Resume'"
            :data-from="ru ? 'С этого кадра' : 'Play from here'"
            :data-replay="ru ? 'Сначала' : 'Replay'"
          >
            <span class="lab-action-text"></span><StudioIcon name="play" /><StudioIcon
              name="pause"
            />
          </button>
          <p
            v-if="!isFilm"
            class="lab-status"
            role="status"
            :data-error="
              ru ? 'Эффект недоступен в этом браузере.' : 'This browser cannot display the effect.'
            "
          ></p>
        </div>
        <figure v-if="'film' in current" class="lab-stage-media">
          <div class="lab-phases" role="group" :aria-label="ru ? 'Ключевые кадры' : 'Key frames'">
            <button
              type="button"
              v-for="(shot, i) in current.shots"
              :key="shot.frame"
              :data-seek="shot.frame / fps"
              :data-observation="current.observations[i]"
              disabled
              aria-controls="lab-film"
            >
              <picture><img :src="shot.src" width="324" height="576" alt="" /></picture>
              <span>{{ shot.time }}</span
              >{{ current.phases[i] }}
            </button>
          </div>
          <video
            id="lab-film"
            class="room-print"
            width="540"
            height="960"
            playsinline
            :muted="study !== 'drape'"
            preload="none"
            aria-labelledby="study-title"
            aria-describedby="study-caption"
            :poster="current.poster"
          ></video>
          <template id="lab-media"><video :src="current.film" preload="none"></video></template>
          <noscript>
            <component :is="'style'">#lab-film { display: none; }</component>
            <video
              id="lab-native-film"
              :src="current.film"
              controls
              playsinline
              preload="none"
              :poster="current.poster"
              :aria-label="current.title"
            ></video>
          </noscript>
          <script type="module" src="/src/islands/lab-film.ts"></script>
        </figure>
        <figure v-else-if="'portrait' in current" class="july-window room-print" id="july-scene">
          <div class="july-frame">
            <picture>
              <source
                media="(max-width: 759px) and (orientation: portrait)"
                :srcset="current.portrait"
              />
              <img
                :src="current.poster"
                width="1672"
                height="941"
                fetchpriority="high"
                decoding="async"
                :alt="landscape"
              />
            </picture>
            <div class="july-distance" aria-hidden="true">
              <div class="july-sky"></div>
              <div class="july-herd">
                <i v-for="n in 3" :key="n" class="july-cow" :class="{ 'july-pied': n > 1 }">
                  <span class="july-neck"></span>
                  <span class="july-tail"></span>
                </i>
              </div>
            </div>
          </div>
          <script type="module" src="/src/islands/lab-july.ts"></script>
        </figure>
        <figure v-else class="cloud-frame">
          <img
            id="cloud-cover"
            class="room-print"
            :src="current.poster"
            alt=""
            width="1440"
            height="810"
          />
          <canvas
            id="cloud-canvas"
            tabindex="0"
            :aria-label="current.title"
            aria-describedby="study-caption"
            hidden
          ></canvas>
          <script type="module" src="/src/islands/cloud-study.ts"></script>
        </figure>
      </div>
      <nav class="lab-index" :aria-label="ru ? 'Выбрать опыт' : 'Choose a study'">
        <a
          v-for="(id, n) in studyOrder"
          :key="id"
          :id="id"
          class="lab-card"
          :href="prefix + '/lab/' + id"
          :aria-label="studies[id].parameter + ' · ' + studies[id].title"
          :aria-current="id === study ? 'page' : undefined"
        >
          <img :src="studies[id].thumb" width="144" height="90" alt="" decoding="async" />
          <span
            ><small>0{{ n + 1 }}</small
            >{{ studies[id].parameter }}</span
          >
        </a>
      </nav>
      <aside class="lab-note" aria-labelledby="study-note">
        <h2 id="study-note" data-reveal>{{ current.medium }}</h2>
        <p data-reveal="copy">{{ current.note }}</p>
      </aside>
    </article>
    <template #footer>
      <RoomLinks
        :companion="{ ...current.related, href: prefix + current.related.href }"
        :next="{
          href: prefix + '/lab/' + nextId,
          label: ru ? 'Дальше' : 'Up next',
          title: next.title,
          image: next.thumb,
        }"
      />
    </template>
    <script type="module" src="/src/islands/link-return.ts"></script>
  </SitePage>
</template>
