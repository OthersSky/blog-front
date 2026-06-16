<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';

import ArticleCard from '@/components/ArticleCard.vue';
import ErrorState from '@/components/ErrorState.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { listArticles } from '@/services/blogService';
import type { ArticleListItem } from '@/types/blog';

const route = useRoute();
const keyword = computed(() => String(route.query.q ?? '').trim());
const {
  data: articles,
  loading,
  error,
  retry,
} = useAsyncState<ArticleListItem[]>(async () => {
  const result = await listArticles({ keyword: keyword.value, pageSize: 20 });
  return result.items;
}, []);

watch(
  keyword,
  () => {
    void retry();
  },
  { immediate: true },
);
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">搜索结果</p>
    <h1>{{ keyword ? `“${keyword}”` : '请输入关键词' }}</h1>
  </section>
  <ErrorState v-if="error" :message="error" @retry="retry" />
  <div v-else-if="articles.length" class="article-stack">
    <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
  </div>
  <EmptyState v-else-if="!loading" title="没有匹配文章" description="换一个关键词再试。" />
</template>
