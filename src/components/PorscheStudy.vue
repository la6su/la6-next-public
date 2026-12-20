<script setup lang="ts">
import { cases, caseImageSrcset } from '../cases'
import type { Lang } from '../site'
import CaseChapter from './CaseChapter.vue'
import StudioIcon from './StudioIcon.vue'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const media = '/assets/projects/porsche-718-spyder'
const project = cases['porsche-718-spyder']
const visual = project.visual!
const [film, edit, studies] = project.chapters
const title = project.galleryCaption.subject[lang]
const cuts = [
  { size: 'compact', film: media + '/journey-mobile.mp4', study: project.film!.src },
  { size: 'wide', film: media + '/journey.mp4', study: media + '/night-drive.mp4' },
]
const shots = [
  {
    file: 'city',
    time: 11,
    alt: ru ? 'Porsche на ночной улице' : 'Porsche on a city street at night',
  },
  {
    file: 'mirror',
    time: 13,
    alt: ru ? 'Ferrari F40 в зеркале Porsche' : 'A Ferrari F40 in the side mirror',
  },
  { file: 'pair', time: 16, alt: ru ? 'Две машины под эстакадой' : 'Two cars under the overpass' },
  {
    file: 'bend',
    time: 27,
    alt: ru ? 'Porsche на лесном повороте' : 'Porsche rounding a bend in the forest',
  },
  { file: 'mist', time: 30, alt: ru ? 'Туман в боковом зеркале' : 'Mist in the side mirror' },
  {
    file: 'summit',
    time: 34,
    alt: ru ? 'Обе машины на перевале' : 'Both cars at the mountain pass',
  },
]
</script>

<template>
  <article class="spyder-study">
    <CaseChapter
      :id="film!.id"
      class="case-chapter--wide spyder-feature"
      :title="title"
      :copy="
        ru
          ? 'Ночью на развязке встречаются Porsche 718 Spyder RS и Ferrari F40. Водители обмениваются взглядами и едут дальше вместе. К рассвету они уже в горах.'
          : 'A Porsche 718 Spyder RS and a Ferrari F40 meet at a motorway interchange at night. The drivers exchange a glance and carry on together. By sunrise they’re in the mountains.'
      "
    >
      <figure class="spyder-screen">
        <img
          :src="media + '/journey-1248.webp'"
          :srcset="`${media}/journey-768.webp 768w, ${media}/journey-1248.webp 1248w, ${media}/journey-1920.webp 1920w`"
          sizes="(min-width: 154rem) 124rem, (min-width: 96rem) 78vw, 88vw"
          width="1920"
          height="800"
          loading="lazy"
          decoding="async"
          :alt="
            ru
              ? 'Чёрный Porsche следует за красной Ferrari под огнями развязки'
              : 'A black Porsche follows a red Ferrari through the illuminated interchange'
          "
        />
        <a
          v-for="cut in cuts"
          :key="cut.size"
          class="spyder-play"
          :class="'spyder-' + cut.size"
          :href="cut.film"
          :data-showreel-trigger="title"
        >
          <span class="service-step spyder-play-label">
            <StudioIcon name="play" />
            {{ ru ? 'Смотреть фильм' : 'Play film' }} · <time datetime="PT40S">0:40</time>
          </span>
        </a>
      </figure>
    </CaseChapter>

    <CaseChapter
      :id="edit!.id"
      class="case-chapter--wide spyder-edit"
      :title="ru ? 'Ночь и утро' : 'Night and dawn'"
      :copy="
        ru
          ? 'На рассвете мы повторили три ночных ракурса. Там, где в зеркале была красная Ferrari, теперь видна только дорога в тумане.'
          : 'At dawn we return to three angles from the night drive. Where the red Ferrari filled the mirror, a stretch of road now disappears into the mist.'
      "
    >
      <ol class="spyder-frames" :aria-label="ru ? 'Кадры фильма' : 'Film stills'">
        <li v-for="shot in shots" :key="shot.file">
          <img
            :src="`${media}/${shot.file}-480.webp`"
            :srcset="`${media}/${shot.file}-480.webp 480w, ${media}/${shot.file}-960.webp 960w`"
            sizes="(min-width: 150rem) 41rem, (min-width: 48rem) 29vw, 46vw"
            width="480"
            height="200"
            loading="lazy"
            decoding="async"
            alt=""
          />
          <a
            v-for="cut in cuts"
            :key="cut.size"
            class="spyder-play"
            :class="'spyder-' + cut.size"
            :href="`${cut.film}#t=${shot.time}`"
            :aria-label="`${shot.alt}. ${ru ? 'Смотреть с' : 'Play from'} 0:${shot.time}`"
            :data-showreel-trigger="title"
          >
            <span class="spyder-time">
              <StudioIcon name="play" />
              00:{{ shot.time }}
            </span>
          </a>
        </li>
      </ol>
    </CaseChapter>

    <CaseChapter
      :id="studies!.id"
      class="case-chapter--wide"
      :title="studies!.label[lang]"
      :copy="visual.description[lang]"
    >
      <div class="spyder-studies">
        <img
          :src="visual.cover"
          :srcset="caseImageSrcset(visual.cover)"
          sizes="(min-width: 48rem) 43vw, 92vw"
          width="1440"
          height="810"
          loading="lazy"
          decoding="async"
          :alt="visual.alt[lang]"
        />
        <figure id="night-drive" class="spyder-screen">
          <img
            :src="media + '/night-drive-1100.webp'"
            :srcset="`${media}/night-drive-640.webp 640w, ${media}/night-drive-1100.webp 1100w, ${media}/night-drive-1664.webp 1664w`"
            sizes="(min-width: 48rem) 43vw, 92vw"
            width="1664"
            height="960"
            loading="lazy"
            decoding="async"
            :alt="
              ru
                ? 'Чёрный Spyder в свете фонарей на мокрой дороге'
                : 'Black Spyder under streetlights on a wet road'
            "
          />
          <a
            v-for="cut in cuts"
            :key="cut.size"
            class="spyder-play"
            :class="'spyder-' + cut.size"
            :href="cut.study"
            :data-showreel-trigger="project.film!.title[lang]"
          >
            <span class="service-step spyder-play-label">
              <StudioIcon name="play" />
              {{ ru ? 'Ночной проезд' : 'Night drive' }} · <time datetime="PT10S">0:10</time>
            </span>
          </a>
        </figure>
      </div>
    </CaseChapter>
  </article>
</template>
