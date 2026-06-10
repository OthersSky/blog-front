<script setup lang="ts">
import { computed } from 'vue';

import { renderMarkdown } from '@/services/markdownService';

const props = defineProps<{
  content: string;
}>();

const rendered = computed(() => renderMarkdown(props.content));
</script>

<template>
  <!-- The renderer escapes all raw HTML before producing markup. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div class="markdown-body" v-html="rendered" />
</template>
