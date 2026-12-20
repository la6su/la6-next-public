<script setup lang="ts">
import SitePage from '../layouts/SitePage.vue'
import type { Lang } from '../site'
import { worksPageCopy } from '../worksPage'

defineProps<{ lang: Lang }>()
</script>

<template>
  <SitePage
    :lang="lang"
    path="/works"
    :title="worksPageCopy[lang].title"
    :description="worksPageCopy[lang].description"
  />
</template>
