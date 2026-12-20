<script setup lang="ts">
defineProps<{ id: string; label?: string; title: string; copy: string }>()
</script>

<template>
  <section :id="id" class="case-chapter" :aria-labelledby="`${id}-heading`">
    <div class="case-chapter-inner">
      <header class="case-chapter-heading">
        <p v-if="label" class="case-chapter-count" data-reveal>{{ label }}</p>
        <h2 data-reveal :id="`${id}-heading`">{{ title }}</h2>
        <p class="case-chapter-copy" data-reveal="copy">{{ copy }}</p>
        <div v-if="$slots.actions" class="case-chapter-actions">
          <slot name="actions" />
        </div>
      </header>
      <div class="case-chapter-media">
        <slot />
      </div>
      <div v-if="$slots.after" class="case-chapter-after">
        <slot name="after" />
      </div>
    </div>
  </section>
</template>
