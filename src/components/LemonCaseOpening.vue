<script setup lang="ts">
import type { Lang } from '../site'
import CaseChapter from './CaseChapter.vue'
import CaseHeroSection from './CaseHeroSection.vue'
import StudioIcon from './StudioIcon.vue'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const assets = '/assets/projects/itsalive-studio/'
const room = assets + 'interior/'
const cast = [
  { name: 'Robulya', id: 'robulya', portrait: room + 'robulya-phone.mp4' },
  { name: 'Geysha', id: 'geysha', portrait: assets + 'room-selection.mp4' },
  { name: 'Lena', id: 'lena', portrait: room + 'lena-phone.mp4' },
]
</script>

<template>
  <CaseHeroSection
    id="itsalive-studio"
    class="room-interior"
    :lang="lang"
    title="Lemonroom"
    category="it’salive studio · 3D"
  >
    <div class="room-camera">
      <div class="room-art">
        <picture>
          <source
            media="(max-aspect-ratio: 11/10)"
            type="image/avif"
            :srcset="room + 'plum-portrait-480.avif 480w, ' + room + 'plum-portrait-863.avif 863w'"
            sizes="100vw"
          />
          <source
            media="(max-aspect-ratio: 11/10)"
            :srcset="room + 'plum-portrait-480.webp 480w, ' + room + 'plum-portrait-863.webp 863w'"
            sizes="100vw"
          />
          <source
            type="image/avif"
            :srcset="room + 'plum-day-960.avif 960w, ' + room + 'plum-day-1586.avif 1586w'"
            sizes="100vw"
          />
          <img
            :src="room + 'plum-day-960.webp'"
            :srcset="room + 'plum-day-960.webp 960w, ' + room + 'plum-day-1586.webp 1586w'"
            width="1586"
            height="992"
            sizes="100vw"
            fetchpriority="high"
            alt=""
          />
        </picture>
        <nav :aria-label="ru ? 'Выбрать персонажа' : 'Choose a character'">
          <template v-for="actor in cast" :key="actor.id">
            <a
              v-for="(url, format) in {
                landscape: assets + 'select-' + actor.id + '.mp4',
                portrait: actor.portrait + '?v=3',
              }"
              :key="format"
              :href="url"
              class="room-pin"
              :class="['room-pin-' + actor.id, 'room-pin-' + format]"
              :data-showreel-trigger="actor.name + ' · Lemonroom'"
              :aria-label="(ru ? 'Посмотреть сцену ' : 'Watch the scene with ') + actor.name"
            >
              <span
                ><StudioIcon name="play" /><b>{{ actor.name }}</b></span
              >
            </a>
          </template>
        </nav>
      </div>
    </div>
  </CaseHeroSection>

  <article class="room-chapters">
    <CaseChapter
      id="details"
      :title="ru ? 'Одна комната вместо меню' : 'A room as the menu'"
      :copy="
        ru
          ? 'Для it’salive studio мы собрали работы в 3D-галерее. Каждый персонаж открывает свою сцену. Камера приближается к герою, меняется цвет фона и начинается анимация.'
          : 'We built a 3D portfolio for it’salive studio. Each character opens a scene. The camera moves in, the background changes colour and the animation begins.'
      "
    >
      <div class="room-gallery">
        <img
          :src="assets + 'gallery-view.webp'"
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
          :alt="
            ru
              ? 'Общий вид оригинальной 3D-комнаты со всеми персонажами'
              : 'The full cast in the original 3D room'
          "
        />
      </div>
    </CaseChapter>
    <CaseChapter
      id="characters"
      class="case-chapter--wide"
      :title="ru ? 'Три персонажа' : 'Three characters'"
      :copy="
        ru
          ? 'Выберите героя, чтобы увидеть переход от общего плана к его анимации. Каждая запись длится шесть секунд.'
          : 'Pick a character to follow the camera from the gallery into their animation. Each recording lasts six seconds.'
      "
    >
      <ul class="room-triptych">
        <li v-for="actor in cast" :key="actor.id">
          <a
            class="room-scene"
            :href="assets + 'select-' + actor.id + '.mp4'"
            :data-showreel-trigger="actor.name + ' · Lemonroom'"
            :aria-label="
              (ru ? 'Посмотреть сцену ' : 'Watch the scene with ') + actor.name + ', 0:06'
            "
          >
            <img
              :src="assets + 'scene-' + actor.id + '.webp'"
              width="680"
              height="680"
              loading="lazy"
              decoding="async"
              alt=""
            />
            <span class="room-scene-play" aria-hidden="true"><StudioIcon name="play" /></span>
          </a>
          <p class="room-scene-meta" data-reveal>
            <b>{{ actor.name }}</b>
            <time datetime="PT6S">0:06</time>
          </p>
        </li>
      </ul>
    </CaseChapter>
  </article>
</template>
