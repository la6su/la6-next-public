<script setup lang="ts">
import { cases, caseOrder, type CaseId } from '../cases'
import type { Lang } from '../site'

const { id, lang, title, category, next } = defineProps<{
  id: CaseId
  lang: Lang
  title?: string
  category?: string
  next?: boolean
}>()
const project = cases[id]
const number = String(caseOrder.indexOf(id) + 1).padStart(2, '0')
const total = String(caseOrder.length).padStart(2, '0')
</script>

<template>
  <div class="case-front-caption">
    <p>
      <span class="case-front-count">{{ number }} / {{ total }}</span>
      <span class="case-front-rule" aria-hidden="true"></span>
      <span>{{ category ?? project.category[lang] }}</span>
    </p>
    <h2 v-if="next" id="next-title">{{ project.title }}</h2>
    <h1 v-else id="case-title">{{ title ?? project.title }}</h1>
  </div>
</template>
