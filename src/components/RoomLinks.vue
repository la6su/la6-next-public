<script setup lang="ts">
import StudioIcon from './StudioIcon.vue'
type Destination = { href: string; label: string; title: string; image?: string }
defineProps<{ companion: Destination; next: Destination }>()
</script>

<template>
  <footer class="room-links">
    <div>
      <a data-reveal v-for="item in [companion, next]" :key="item.href" :href="item.href">
        <img v-if="item.image" :src="item.image" alt="" width="96" height="96" loading="lazy" />
        <span
          ><small>{{ item.label }}</small
          >{{ item.title }}</span
        >
        <StudioIcon name="next" />
      </a>
    </div>
  </footer>
</template>
