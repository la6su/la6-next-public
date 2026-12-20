<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import JournalImage from './JournalImage.vue'
import JournalJuly from './JournalJuly.vue'
import julyCss from '../styles/lab-july.less?inline'
import stepCss from '../styles/components/service-step.css?inline'
import RoomLinks from './RoomLinks.vue'
import StudioIcon from './StudioIcon.vue'
import { notes, publicationDate } from '../blogPage'
import type { Lang } from '../site'
import journalCss from '../styles/post.less?inline'

const { lang, study } = defineProps<{ lang: Lang; study: keyof typeof notes }>()
const ru = lang === 'ru'
const prefix = ru ? '/ru' : ''
const note = notes[study]
const copy = note[lang]
const portal = study === 'portal'
const next = portal ? notes.idle : notes.portal
const back = { href: prefix + '/blog#' + note.anchor, label: ru ? 'Журнал' : 'Journal' }
const example = portal
  ? {
      href: prefix + '/lab/threshold',
      title: ru ? 'Свет в проёме' : 'Light in a doorway',
      label: ru ? 'В Лаборатории' : 'In the Lab',
      image: '/assets/studio/portal-640.webp',
    }
  : {
      href: prefix + '/lab',
      title: ru ? 'Лаборатория' : 'Lab',
      label: ru ? 'Эксперименты' : 'Experiments',
      image: '/assets/lab/wave-' + lang + '.webp',
    }
</script>

<template>
  <SitePage
    :lang="lang"
    :path="note.path"
    :title="copy.title + ' — LA6'"
    :description="copy.lead"
    og-type="article"
    :og-image="{ path: note.full, alt: copy.alt }"
    :published-time="note.date"
    :page-critical="journalCss + (portal ? '' : julyCss + stepCss)"
  >
    <article :id="note.path.split('/').pop()" class="journal-article">
      <header>
        <div class="uk-flex uk-flex-middle">
          <a class="uk-flex uk-flex-middle" :href="back.href"
            ><StudioIcon name="previous" />{{ back.label }}</a
          >
          <time :datetime="note.date">{{ publicationDate(note.date, lang) }}</time>
        </div>
        <h1>{{ copy.title }}</h1>
        <p>{{ copy.lead }}</p>
      </header>
      <div class="journal-plate" :data-note="study">
        <figure>
          <JournalImage v-if="portal" :study="study" :lang="lang" />
          <JournalJuly v-else :lang="lang" />
        </figure>
        <nav class="chapter-index" :aria-label="ru ? 'Содержание' : 'Contents'">
          <a v-for="(chapter, i) in copy.chapters" :key="i" :href="'#chapter-' + (i + 1)">
            <small>0{{ i + 1 }}</small
            >{{ chapter.label }}
          </a>
        </nav>
      </div>
      <div class="journal-reading">
        <section
          v-for="(chapter, i) in copy.chapters"
          :id="'chapter-' + (i + 1)"
          :key="chapter.label"
          tabindex="-1"
        >
          <small data-reveal>0{{ i + 1 }} / {{ chapter.label }}</small>
          <h2 data-reveal>{{ chapter.title }}</h2>
          <p data-reveal="copy">{{ chapter.text[0] }}</p>
          <p data-reveal="copy">{{ chapter.text[1] }}</p>
        </section>
        <a class="journal-example uk-flex uk-flex-middle" data-reveal :href="example.href">
          <img :src="example.image" width="160" height="100" alt="" loading="lazy" />
          <span
            ><small>{{ example.label }}</small
            >{{ example.title }}</span
          >
          <StudioIcon name="open" />
        </a>
      </div>
    </article>
    <template #footer>
      <RoomLinks
        id="contact"
        :companion="{
          href: prefix + '/contact',
          label: ru ? 'Связь со студией' : 'Get in touch',
          title: ru ? 'Обсудить проект' : 'Discuss a project',
        }"
        :next="{
          href: prefix + next.path,
          label: ru ? 'Другая заметка' : 'Another note',
          title: next[lang].title,
          image: next.photo,
        }"
      />
    </template>
    <script type="module" src="/src/islands/link-return.ts"></script>
  </SitePage>
</template>
