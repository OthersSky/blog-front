<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    message: string;
    retryText?: string;
  }>(),
  {
    title: '加载失败',
    retryText: '重试',
  },
);

defineEmits<{
  retry: [];
}>();
</script>

<template>
  <div class="empty-state" role="alert">
    <h2>{{ title }}</h2>
    <p>{{ message }}</p>
    <button class="button secondary" type="button" @click="$emit('retry')">{{ retryText }}</button>
  </div>
</template>
