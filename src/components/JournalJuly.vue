<script setup lang="ts">
import StudioIcon from './StudioIcon.vue'
import type { Lang } from '../site'
const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
</script>

<template>
  <div class="journal-july" id="journal-july">
    <div class="july-window">
      <div class="july-frame">
        <picture>
          <source
            media="(max-width: 759px) and (orientation: portrait)"
            srcset="/assets/studio/manifesto/july-tall.webp"
          />
          <img
            src="/assets/studio/manifesto/july.webp"
            width="1672"
            height="941"
            decoding="async"
            :alt="
              ru
                ? 'Летний луг с коровами и остановкой у дороги.'
                : 'A summer meadow with cows and a roadside shelter.'
            "
          />
        </picture>
        <div class="july-distance" aria-hidden="true">
          <div class="july-sky"></div>
          <div class="july-herd">
            <i v-for="n in 3" :key="n" class="july-cow" :class="{ 'july-pied': n > 1 }">
              <span class="july-neck"></span><span class="july-tail"></span>
            </i>
          </div>
        </div>
      </div>
    </div>
    <button
      hidden
      type="button"
      class="service-step journal-july-toggle"
      aria-controls="journal-july"
      :data-play="ru ? 'Оживить луг' : 'Animate the meadow'"
      :data-pause="ru ? 'Остановить' : 'Pause'"
    >
      <span>{{ ru ? 'Оживить луг' : 'Animate the meadow' }}</span
      ><StudioIcon class="journal-july-play" name="play" /><StudioIcon
        class="journal-july-pause"
        name="pause"
      />
    </button>
    <script type="module" src="/src/islands/journal-july.ts"></script>
  </div>
</template>
