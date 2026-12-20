<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import StudioIcon from './StudioIcon.vue'
import { contactPageCopy, studioEmail, studioProfiles } from '../contactPage'
import { cases, caseHero, caseOrder } from '../cases'
import { projectRoom } from '../project-room'
import contactCss from '../styles/contact.less?inline'
import contactScript from '../scripts/contact.js?raw'
import type { Lang } from '../site'

const { lang } = defineProps<{ lang: Lang }>()
const copy = contactPageCopy[lang]
const ru = lang === 'ru'
const projects = caseOrder.map((id) => {
  const cover = caseHero(id)
  return {
    id,
    title: cases[id].title,
    href: projectRoom(id, lang).href + '#discuss',
    subject: cases[id].contactLabel[lang],
    prompt: cases[id].contactPrompt[lang],
    // The smallest available print is enough for the reflection.
    reflection: cover.srcset?.split(' ')[0] || cover.src,
  }
})
</script>

<template>
  <SitePage
    :lang="lang"
    path="/contact"
    :title="copy.title"
    :description="copy.lead"
    :page-critical="contactCss"
  >
    <section id="start" class="contact-room" aria-labelledby="contact-title">
      <div class="contact-copy">
        <p class="contact-label contact-cue">{{ ru ? 'Контакты' : 'Contact' }}</p>
        <a hidden class="contact-return" :data-projects="JSON.stringify(projects)">
          <StudioIcon name="previous" />
          <span class="jlz-visually-hidden">{{ ru ? 'К кейсу' : 'Back to' }}</span>
        </a>
        <h1 id="contact-title">
          <span>{{ copy.heading[0] + ' ' }}</span>
          <span>{{ copy.heading[1] }}</span>
        </h1>
        <p class="contact-lead" data-reveal="copy">{{ copy.lead }}</p>
        <div class="contact-address" data-reveal="action">
          <a id="details" class="studio-mail" :href="copy.mailto">
            <span>{{ studioEmail }}</span> <StudioIcon name="open" />
          </a>
          <div class="contact-actions uk-flex uk-flex-between uk-flex-middle">
            <button
              type="button"
              hidden
              class="contact-copy-mail"
              :title="copy.copyEmail"
              :aria-label="copy.copyEmail"
              :data-done="copy.copied"
              :data-manual="copy.manual"
            >
              <StudioIcon name="copy" /><span>{{ ru ? 'Скопировать' : 'Copy email' }}</span>
            </button>
            <a id="elsewhere" :href="studioProfiles.telegram" :aria-label="copy.telegram">
              <span class="contact-full">{{ copy.telegram }}</span
              ><span class="contact-short">Telegram</span> <StudioIcon name="open" />
            </a>
          </div>
          <span class="contact-feedback" role="status"></span>
        </div>
      </div>
      <figure class="contact-art">
        <svg
          class="contact-dial"
          aria-hidden="true"
          viewBox="0 0 400 400"
          fill="none"
          stroke="currentColor"
        >
          <circle
            cx="200"
            cy="200"
            r="189"
            pathLength="96"
            stroke-width="2.5"
            stroke-dasharray=".048 .952"
            opacity=".38"
          />
          <circle
            cx="200"
            cy="200"
            r="189"
            pathLength="24"
            stroke-width="7"
            stroke-dasharray=".016 .984"
            opacity=".72"
          />
          <g class="contact-hour" stroke="none" fill="currentColor">
            <circle cx="200" cy="11" r="6" opacity=".24" />
            <circle cx="200" cy="11" r="2.8" />
          </g>
          <g fill="currentColor" stroke="none" text-anchor="middle" dominant-baseline="central">
            <text x="200" y="26">00</text>
            <text x="374" y="200">06</text>
            <text x="200" y="374">12</text>
            <text x="26" y="200">18</text>
          </g>
        </svg>
        <div class="contact-glass" aria-hidden="true">
          <picture class="contact-glyph">
            <source media="(max-width: 720px)" srcset="/assets/studio/contact/at-small.webp" />
            <!-- Use the same request mode as the CSS mask to share a single download. -->
            <img
              crossorigin="anonymous"
              src="/assets/studio/contact/at.webp"
              width="960"
              height="960"
              alt=""
            />
          </picture>
        </div>
        <figcaption class="contact-label" id="location">
          {{ copy.location }} <time hidden></time>
        </figcaption>
      </figure>
      <script v-html="contactScript"></script>
    </section>
    <template #footer>
      <footer class="contact-foot" data-reveal>
        <p class="contact-label">{{ copy.remote }}</p>
        <a :href="studioProfiles.github">GitHub <StudioIcon name="open" /></a>
        <a id="explore" :href="ru ? '/ru/works' : '/works'">
          {{ ru ? 'Работы' : 'Works' }} <StudioIcon name="next" />
        </a>
      </footer>
    </template>
    <script type="module" src="/src/islands/link-return.ts"></script>
  </SitePage>
</template>
