<script setup lang="ts">
import { projectRoom } from '../project-room'
import type { Component } from 'vue'
import landingCss from '../styles/case-landing.less?inline'
import caseTransitionCss from '../styles/case-transition.css?inline'
import caseTransitionJs from '../scripts/case-transition.js?raw'
import CaseStudyNote from './CaseStudyNote.vue'
import LemonCaseOpening from './LemonCaseOpening.vue'
import lemonCss from '../styles/lemon-case.less?inline'
import ArtCaseOpening from './ArtCaseOpening.vue'
import artCss from '../styles/art-case.less?inline'
import RegionCaseOpening from './RegionCaseOpening.vue'
import regionCss from '../styles/region-case.less?inline'
import PorscheStudy from './PorscheStudy.vue'
import porscheCss from '../styles/porsche-case.less?inline'
import mapCss from '../styles/map-case.less?inline'
import StudioIcon from './StudioIcon.vue'
import SitePage from '../layouts/SitePage.vue'
import IservCaseOpening from './IservCaseOpening.vue'
import MyataCaseOpening from './MyataCaseOpening.vue'
import menuCss from '../styles/myata-case.less?inline'
import CaseHeroSection from './CaseHeroSection.vue'
import CaseCaption from './CaseCaption.vue'
import MospalCaseOpening from './MospalCaseOpening.vue'
import mospalCss from '../styles/mospal-case.less?inline'
import { cases, caseOrder, caseCover, caseHero, caseThumbnail, type CaseId } from '../cases'
import type { Lang } from '../site'

const props = defineProps<{ lang: Lang; id: CaseId }>()
const data = cases[props.id]
const prefix = props.lang === 'ru' ? '/ru' : ''
const position = caseOrder.indexOf(props.id)
const openings: Record<CaseId, { component: Component; css?: string }> = {
  'itsalive-studio': { component: LemonCaseOpening, css: lemonCss },
  'art-concept': { component: ArtCaseOpening, css: artCss },
  regionzhilstroy: { component: RegionCaseOpening, css: regionCss },
  iserv: { component: IservCaseOpening },
  'porsche-718-spyder': { component: PorscheStudy, css: porscheCss },
  'embroidered-map-chuvashia': { component: CaseStudyNote, css: mapCss },
  'myata-platinum': { component: MyataCaseOpening, css: menuCss },
  mospal: { component: MospalCaseOpening, css: mospalCss },
}
const opening = openings[props.id]
const back = {
  href: projectRoom(props.id, props.lang).galleryHref,
  label: props.lang === 'ru' ? 'Все работы' : 'All works',
}
const nextPosition = (position + 1) % caseOrder.length
const nextId = caseOrder[nextPosition]!
const next = cases[nextId]
const nextCover = caseHero(nextId)
const nextHref = projectRoom(nextId, props.lang).href
const share = data.heroPreview?.fit === 'contain' ? data.heroPreview : caseCover(props.id)
</script>

<template>
  <SitePage
    :showreel="id === 'art-concept' || id === 'porsche-718-spyder' ? 'with-sound' : true"
    :page-critical="landingCss + caseTransitionCss + (opening.css ?? '')"
    :lang="lang"
    :path="`/works/${id}`"
    :title="`${data.title} — LA6`"
    :description="data.lead[lang]"
    :og-image="{
      path: share.src,
      alt: share.sliderAlt?.[lang] ?? data.coverAlt[lang],
    }"
  >
    <template #styles>
      <link v-if="id === 'iserv'" rel="stylesheet" href="/src/styles/iserv-case.less" />
      <link rel="stylesheet" href="/src/styles/case-room.less" />
      <script v-html="caseTransitionJs"></script>
      <script type="module" src="/src/islands/case-stage.ts"></script>
    </template>
    <CaseHeroSection v-if="id !== 'itsalive-studio'" :id="id" :lang="lang" />
    <component :is="opening.component" :lang="lang" />
    <section id="next" class="case-exit" :style="{ '--case-light': next.light }">
      <article class="case-credit">
        <p class="case-credit__label" data-reveal>
          {{ lang === 'ru' ? 'Вклад LA6' : 'LA6 contribution' }}
          <span>{{ data.title }}</span>
        </p>
        <p class="case-credit__role" data-reveal="copy">{{ data.lead[lang] }}</p>
        <a
          id="discuss"
          class="case-exit-contact service-step"
          data-reveal="action"
          :href="`${prefix}/contact?work=${id}`"
        >
          {{ data.contactLabel[lang] }}
          <StudioIcon name="next" />
        </a>
      </article>
      <a
        class="case-exit-project"
        :class="{
          'case-exit-banner': nextCover.fit === 'contain' || nextId === 'porsche-718-spyder',
        }"
        :href="nextHref"
        aria-labelledby="next-label next-title"
      >
        <img
          :src="nextCover.src"
          :srcset="nextCover.srcset"
          sizes="(max-width: 767px) 100vw, 88vw"
          :width="nextCover.width"
          :height="nextCover.height"
          loading="lazy"
          decoding="async"
          alt=""
        />
        <div class="case-exit-info">
          <CaseCaption data-reveal :id="nextId" :lang="lang" next />
          <span id="next-label" class="case-exit-action" data-reveal="copy">
            {{ lang === 'ru' ? 'Следующая работа' : 'Next project' }}
            <span
              class="case-exit-dial"
              aria-hidden="true"
              :style="{ '--divisions': caseOrder.length, '--position': nextPosition }"
            >
              <StudioIcon name="next" />
            </span>
          </span>
        </div>
      </a>
    </section>
    <template #footer>
      <footer class="case-links">
        <a :href="back.href"><StudioIcon name="index" />{{ back.label }}</a>
        <nav class="case-strip" :aria-label="lang === 'ru' ? 'Выбор проекта' : 'Choose a project'">
          <a
            v-for="work in caseOrder"
            :key="work"
            :href="work === id ? undefined : projectRoom(work, lang).href"
            :aria-current="work === id ? 'page' : undefined"
          >
            <img
              :src="caseThumbnail(work)"
              :alt="cases[work].title"
              width="160"
              height="96"
              loading="lazy"
              fetchpriority="low"
              decoding="async"
            />
            <span aria-hidden="true">{{ cases[work].title }}</span>
          </a>
        </nav>
        <a :href="'#' + id"
          >{{ lang === 'ru' ? 'Наверх' : 'Back to top' }}<StudioIcon name="next"
        /></a>
      </footer>
    </template>
  </SitePage>
</template>
