<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import JournalImage from './JournalImage.vue'
import RoomLinks from './RoomLinks.vue'
import StudioIcon from './StudioIcon.vue'
import { notes, publicationDate } from '../blogPage'
import journalCss from '../styles/post.less?inline'
import type { Lang } from '../site'

const { lang } = defineProps<{ lang: Lang }>()
const ru = lang === 'ru'
const prefix = ru ? '/ru' : ''
const title = ru ? 'Журнал' : 'Journal'
const orderedNotes = [
  ['portal', notes.portal],
  ['idle', notes.idle],
] as const
const lead = ru
  ? 'Идеи студии о цифровой культуре, пространстве и визуальном опыте.'
  : 'Studio perspectives on digital culture, space and visual experience.'
const contact = { href: prefix + '/contact', label: ru ? 'Обсудить проект' : 'Discuss a project' }
</script>

<template>
  <SitePage
    :lang="lang"
    path="/blog"
    :title="title + ' — LA6'"
    :description="lead"
    :og-image="{ path: notes.portal.full, alt: notes.portal[lang].alt }"
    :page-critical="journalCss"
  >
    <article id="blog" class="journal-index">
      <h1 id="journal-title">{{ title }}</h1>
      <div id="process-notes" class="journal-notes">
        <article v-for="[key, note] in orderedNotes" :key="key" :id="note.anchor">
          <a
            :id="note.anchor + '-link'"
            :href="prefix + note.path"
            :aria-labelledby="key + '-title'"
            :aria-describedby="key + '-lead'"
          >
            <JournalImage :study="key" :lang="lang" variant="cover" />
            <div class="journal-caption">
              <div class="journal-meta uk-flex uk-flex-middle" data-reveal>
                <small>{{ note[lang].topic }}</small>
                <time :datetime="note.date">{{ publicationDate(note.date, lang) }}</time>
              </div>
              <h2 data-reveal :id="key + '-title'">{{ note[lang].title }}</h2>
              <p data-reveal="copy" :id="key + '-lead'">{{ note[lang].lead }}</p>
            </div>
            <span
              class="journal-enter uk-flex uk-flex-middle"
              data-reveal="action"
              aria-hidden="true"
            >
              <span>{{ ru ? 'Читать статью' : 'Read article' }}</span
              ><StudioIcon name="next" />
            </span>
          </a>
        </article>
      </div>
    </article>
    <template #footer>
      <RoomLinks
        id="contact"
        :companion="{
          href: prefix + '/lab',
          label: ru ? 'Эксперименты' : 'Experiments',
          title: ru ? 'Лаборатория' : 'Lab',
        }"
        :next="{
          href: contact.href,
          label: ru ? 'Связь со студией' : 'Get in touch',
          title: contact.label,
        }"
      />
    </template>
    <script type="module" src="/src/islands/link-return.ts"></script>
  </SitePage>
</template>
