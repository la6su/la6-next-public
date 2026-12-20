<script setup lang="ts">
import { uiLabels } from '../site'
import type { Lang, RailStep } from '../site'

defineProps<{ lang: Lang; steps: RailStep[] }>()
</script>

<template>
  <nav class="jlz-storyline" :aria-label="uiLabels.sections[lang]">
    <a v-for="(step, i) in steps" :key="step.id" :href="`#${step.id}`"
      ><span aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span
      ><span class="jlz-visually-hidden">{{ step.label[lang] }}</span></a
    >
  </nav>
  <script type="module" src="/src/islands/rail.ts"></script>
</template>
