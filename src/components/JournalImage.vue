<script setup lang="ts">
import { notes } from '../blogPage'
import type { Lang } from '../site'

const { study, lang, variant } = defineProps<{
  study: keyof typeof notes
  lang: Lang
  variant?: 'cover' | 'detail'
}>()
const note = notes[study]
const sizes =
  variant === 'cover'
    ? study === 'portal'
      ? '(min-width: 800px) 76vw, 100vw'
      : '(min-width: 800px) 25vw, 100vw'
    : '(min-width: 900px) 62vw, 106vw'
</script>

<template>
  <div
    class="journal-image"
    :class="{ 'room-print': variant !== 'detail' }"
    :data-note="study"
    :style="{ '--print-name': 'note-' + study }"
  >
    <img
      class="base"
      :src="note.photo"
      :srcset="note.srcset"
      :sizes="sizes"
      width="1600"
      height="900"
      :fetchpriority="variant && study === 'idle' ? 'auto' : 'high'"
      :alt="variant ? '' : note[lang].alt"
    />
  </div>
</template>
