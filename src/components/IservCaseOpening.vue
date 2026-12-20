<script setup lang="ts">
import { cases } from '../cases'
import type { Lang } from '../site'
import StudioIcon from './StudioIcon.vue'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const assets = '/assets/projects/iserv/'
</script>
<template>
  <article id="details" class="iserv-case">
    <section class="iserv-identity">
      <header>
        <p class="iserv-role" data-reveal>{{ ru ? 'Айдентика и сайт' : 'Identity and website' }}</p>
        <h2 data-reveal>
          {{ ru ? 'Узнать школу по одному кадру' : 'Recognise the school in a single frame' }}
        </h2>
        <p data-reveal="copy">
          {{
            ru
              ? 'В галерее ISERV оранжевая рамка держит логотип рядом с фотографией ученика. На сайте тот же цвет выделяет вход в кабинет и запись на занятие.'
              : 'In the ISERV gallery, an orange frame brings the logo into each student photograph. On the website, the same orange marks sign-in and lesson registration.'
          }}
        </p>
      </header>
      <figure>
        <div class="iserv-print-plane">
          <picture>
            <source
              media="(min-width: 64rem)"
              type="image/avif"
              :srcset="
                assets + 'print-table-1120.avif 1120w, ' + assets + 'print-table-1774.avif 1774w'
              "
              sizes="100vw"
              width="1774"
              height="887"
            />
            <source
              media="(min-width: 64rem)"
              :srcset="
                assets + 'print-table-1120.webp 1120w, ' + assets + 'print-table-1774.webp 1774w'
              "
              sizes="100vw"
              width="1774"
              height="887"
            />
            <source
              type="image/avif"
              :srcset="
                assets +
                'print-box-400.avif 400w, ' +
                assets +
                'print-box-800.avif 800w, ' +
                assets +
                'print-box-1120.avif 1120w'
              "
              sizes="(min-width:80rem) 600px,(min-width:48rem) 49vw,100vw"
            />
            <img
              :src="assets + 'print-box-400.webp'"
              :srcset="
                assets +
                'print-box-400.webp 400w, ' +
                assets +
                'print-box-800.webp 800w, ' +
                assets +
                'print-box-1120.webp 1120w'
              "
              sizes="(min-width:80rem) 600px,(min-width:48rem) 49vw,100vw"
              width="1120"
              height="1400"
              loading="lazy"
              alt=""
            />
          </picture>
          <img
            class="iserv-print-photo"
            :src="assets + 'student-print-320.webp'"
            :srcset="
              assets +
              'student-print-320.webp 320w, ' +
              assets +
              'student-print-640.webp 640w, ' +
              assets +
              'student-print-800.webp 800w, ' +
              assets +
              'student-print-1080.webp 1080w'
            "
            sizes="(min-width: 64rem) max(252px, 22.5vw), (min-width: 48rem) 27vw, 56vw"
            width="1080"
            height="1723"
            loading="lazy"
            :alt="
              ru
                ? 'Подлинная фотография ученика за компьютером в сине-оранжевой рамке ISERV, в макете коробки для отпечатков'
                : 'An original student photograph in the blue and orange ISERV frame, presented in a print-box mockup'
            "
          />
        </div>
        <figcaption>
          {{
            ru
              ? 'Фото из галереи ISERV · макет фотобокса'
              : 'ISERV gallery photograph · print-box mockup'
          }}
        </figcaption>
      </figure>
    </section>
    <section id="lesson" class="iserv-lesson">
      <header>
        <p class="iserv-role" data-reveal>
          {{ ru ? 'Фото и видео школы' : 'School photography and film' }}
        </p>
        <h2 data-reveal>{{ ru ? 'Показать родителям урок' : 'Show parents a lesson' }}</h2>
        <p data-reveal="copy">
          {{
            ru
              ? 'Как выглядит класс и чем заняты дети? На сайте об этом рассказывают сами съёмки школы. Фрагмент этого же видео открывает главную.'
              : 'What does the classroom look like, and what are the children doing? The school’s photographs and footage answer both questions. The same film opens its homepage.'
          }}
        </p>
      </header>
      <div class="iserv-classroom">
        <figure class="iserv-footage">
          <video
            controls
            playsinline
            preload="none"
            :poster="assets + 'lesson-poster.webp'"
            :src="assets + 'school-lesson.mp4'"
            width="854"
            height="480"
            :aria-label="ru ? 'Посмотреть видео из класса ISERV' : 'Watch the ISERV classroom film'"
          ></video>
          <figcaption>
            {{
              ru
                ? 'В классе ISERV · фрагмент, 12 с'
                : 'Inside the ISERV classroom · 12-second excerpt'
            }}
          </figcaption>
        </figure>
        <div class="iserv-stills">
          <img
            :src="assets + 'lesson-03.webp'"
            width="480"
            height="766"
            loading="lazy"
            :alt="
              ru
                ? 'Ученик за ноутбуком с цветной сеткой на экране'
                : 'A student works at a laptop with a coloured grid on screen'
            "
          />
          <img
            :src="assets + 'lesson-04.webp'"
            width="480"
            height="766"
            loading="lazy"
            :alt="
              ru
                ? 'Двое учеников рассматривают небольшое устройство вместе'
                : 'Two students look at a small device together'
            "
          />
        </div>
      </div>
    </section>
    <section id="school-site" class="iserv-web">
      <header>
        <h2 data-reveal>
          {{
            ru
              ? 'От выбора курса до сертификата'
              : 'From choosing a course to earning a certificate'
          }}
        </h2>
      </header>
      <div class="iserv-routes">
        <figure class="iserv-screen">
          <figcaption data-reveal="copy">
            {{
              ru
                ? 'Родители выбирают курс по возрасту ребёнка и переходят к записи на пробный урок.'
                : 'Parents choose a course for their child’s age, then go on to book a trial lesson.'
            }}
          </figcaption>
          <div class="iserv-recording">
            <picture>
              <source
                media="(min-width: 64rem)"
                type="image/avif"
                :srcset="
                  assets +
                  'monitor-entry-1120.avif 1120w, ' +
                  assets +
                  'monitor-entry-1774.avif 1774w'
                "
                sizes="100vw"
                width="1774"
                height="887"
              />

              <source
                media="(min-width: 64rem)"
                type="image/webp"
                :srcset="
                  assets +
                  'monitor-entry-1120.webp 1120w, ' +
                  assets +
                  'monitor-entry-1774.webp 1774w'
                "
                sizes="100vw"
                width="1774"
                height="887"
              />
              <img
                :src="assets + 'site-entry.webp'"
                width="780"
                height="1320"
                loading="lazy"
                :alt="ru ? 'ISERV — вход ученика в личный кабинет' : 'ISERV student sign-in'"
              />
            </picture>
          </div>
        </figure>
      </div>
      <a class="iserv-domain" data-reveal="action" :href="cases.iserv.url"
        >iserv-edu.ru <StudioIcon name="open"
      /></a>
    </section>
  </article>
</template>
