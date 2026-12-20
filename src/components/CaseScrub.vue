<script setup lang="ts">
import StudioIcon from './StudioIcon.vue'
defineProps<{ label: string; value: number }>()
</script>
<template>
  <div class="case-scrub">
    <slot />
    <label class="case-scrub-control" hidden>
      <input type="range" min="0" max="100" :value="value" :aria-label="label" />
      <span aria-hidden="true"><StudioIcon name="previous" /><StudioIcon name="next" /></span>
    </label>
  </div>
</template>
