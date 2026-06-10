<script setup lang="ts">
import { Inbox } from 'lucide-vue-next';

defineProps<{
  title: string;
  description: string;
}>();
</script>

<template>
  <div class="empty-state" role="status">
    <Inbox :size="36" aria-hidden="true" />
    <h2>{{ title }}</h2>
    <p>{{ description }}</p>
  </div>
</template>
