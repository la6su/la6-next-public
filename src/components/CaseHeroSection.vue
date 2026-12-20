<script setup lang="ts">
import { cases, caseHero, type CaseId } from '../cases'
import type { Lang } from '../site'
import CaseCaption from './CaseCaption.vue'
import StudioIcon from './StudioIcon.vue'

const { id, lang, title, category } = defineProps<{
  id: CaseId
  lang: Lang
  title?: string
  category?: string
}>()
const project = cases[id]
const preview = caseHero(id)
const chapters = project.chapters
</script>

<template>
  <section
    :id="id"
    class="case-front case-front--photo"
    :class="{ 'case-front--banner': preview.fit === 'contain' }"
    :style="{ '--case-light': project.light }"
    aria-labelledby="case-title"
  >
    <slot>
      <img
        class="case-front-image"
        :src="preview.src"
        :srcset="preview.srcset"
        :sizes="preview.heroSizes ?? '100vw'"
        :width="preview.width"
        :height="preview.height"
        fetchpriority="high"
        :alt="(preview.sliderAlt ?? project.coverAlt)[lang]"
      />
    </slot>
    <div class="case-stage" inert aria-hidden="true"></div>
    <div class="case-front-bottom">
      <CaseCaption :id="id" :lang="lang" :title="title" :category="category" />
      <nav
        v-if="chapters.length"
        class="case-front-chapters"
        :aria-label="lang === 'ru' ? 'Главы проекта' : 'Project chapters'"
      >
        <a
          v-for="(chapter, index) in chapters"
          :key="chapter.id"
          class="case-front-chapter"
          :class="{ 'case-front-down': index === 0 }"
          :href="'#' + chapter.id"
        >
          <span class="case-front-chapter-count">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="case-front-chapter-label">{{ chapter.label[lang] }}</span>
          <span class="case-front-chapter-icon" aria-hidden="true"><StudioIcon name="next" /></span>
        </a>
      </nav>
    </div>
  </section>
</template>
