<script setup lang="ts">
import StudioIcon from './StudioIcon.vue'
import { cases } from '../cases'
import type { Lang } from '../site'

const { lang } = defineProps<{ lang: Lang }>()
const project = cases['myata-platinum']
const table = project.catalogPreview!
const ru = lang === 'ru'
const assets = '/assets/projects/myata-platinum/'
const filmTitle = ru ? 'От QR до корзины' : 'From QR to basket'
</script>

<template>
  <article id="details" class="myata-case">
    <section class="myata-order" aria-labelledby="myata-table">
      <div class="myata-order-inner">
        <header class="myata-order-intro">
          <h2 data-reveal id="myata-table">{{ ru ? 'Стол № 1' : 'Table No. 1' }}</h2>
          <p class="myata-role" data-reveal="copy">
            {{
              ru
                ? 'QR-код на столе открывает меню. В записи гость выбирает салат с морепродуктами и добавляет его в корзину.'
                : 'The QR code on the table opens the menu. Watch a guest pick a seafood salad and add it to the basket.'
            }}
          </p>
          <a class="myata-ticket" data-reveal="action" :href="project.url + '?table=1'">
            <img :src="assets + 'table-one.webp'" width="385" height="385" loading="lazy" alt="" />
            <span>{{ ru ? 'Открыть меню' : 'Open the menu' }}</span
            ><StudioIcon name="open" />
          </a>
        </header>
        <div class="myata-table-plate">
          <a
            class="myata-case-film"
            :href="assets + 'menu-walkthrough.mp4?v=3'"
            :data-showreel-trigger="filmTitle"
            aria-describedby="myata-menu-route"
            :aria-label="
              ru ? 'Смотреть запись от QR до корзины' : 'Play the journey from QR to basket'
            "
          >
            <img
              :src="table.src"
              :srcset="table.srcset"
              sizes="(min-width: 64rem) min(47rem, 52svh), (min-width: 48rem) 52vw, (min-width: 36rem) 560px, 100vw"
              :alt="table.sliderAlt?.[lang]"
              :width="table.width"
              :height="table.height"
              loading="lazy"
            />
            <span class="myata-case-play" data-reveal
              ><StudioIcon name="play" />{{ filmTitle }}<time datetime="PT10S">0:10</time></span
            >
          </a>
          <a class="myata-basket" data-reveal="copy" :href="assets + 'order-summary.webp?v=3'"
            >{{ ru ? 'Корзина · 790 ₽' : 'Basket · 790 ₽' }} <StudioIcon name="open" />
            <img
              class="myata-receipt"
              :src="assets + 'order-summary.webp?v=3'"
              width="720"
              height="684"
              loading="lazy"
              decoding="async"
              alt=""
          /></a>
        </div>
        <p id="myata-menu-route" class="jlz-visually-hidden">
          {{
            ru
              ? 'QR-код стола № 1 открывает меню. В разделе «Еда» гость выбирает «Салаты» и добавляет салат с морепродуктами и соусом маракуйя, 210 г. В корзине одна порция на 790 ₽.'
              : 'The QR code for table 1 opens the menu. Under Food, the guest selects Salads and adds the 210 g seafood salad with passion fruit sauce. The basket holds one portion for 790 rubles.'
          }}
        </p>
      </div>
    </section>
    <section id="community" class="myata-community" aria-labelledby="myata-community">
      <a :href="assets + 'vk-cover-1920.webp'">
        <h2 data-reveal id="myata-community">
          {{ ru ? 'Обложка ВКонтакте' : 'VK community cover' }} <StudioIcon name="open" />
        </h2>
        <img
          :src="assets + 'scene-edition-960.webp'"
          :srcset="
            assets +
            'scene-edition-480.webp 480w, ' +
            assets +
            'scene-edition-960.webp 960w, ' +
            assets +
            'scene-edition-1536.webp 1536w'
          "
          sizes="(min-width: 80rem) clamp(760px, 47vw, 1230px), (min-width: 48rem) 55vw, 100vw"
          :alt="
            ru
              ? 'Золотая монограмма и орнамент Мяты на бордовой коже'
              : 'Myata’s gold monogram and ornament on burgundy leather'
          "
          width="1536"
          height="1024"
          loading="lazy"
          decoding="async"
        />
      </a>
    </section>
  </article>
</template>
