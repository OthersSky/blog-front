<script setup lang="ts">
import { onMounted } from 'vue';

import ArticleCard from '@/components/ArticleCard.vue';
import ErrorState from '@/components/ErrorState.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { listArticles } from '@/services/blogService';
import type { ArticleListItem, PageResult } from '@/types/blog';

const {
  data: result,
  loading,
  error,
  retry,
} = useAsyncState<PageResult<ArticleListItem>>(() => listArticles({ pageSize: 20 }), {
  items: [],
  total: 0,
  page: 1,
  pageSize: 20,
});

onMounted(() => {
  void retry();
});
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">全部文章</p>
    <h1>文章列表</h1>
    <p>按发布时间展示已发布文章，分类、标签和搜索页面复用同一文章卡片模型。</p>
  </section>

  <ErrorState v-if="error" :message="error" @retry="retry" />
  <div v-else-if="result.items.length" class="article-stack">
    <ArticleCard v-for="article in result.items" :key="article.id" :article="article" />
  </div>
  <EmptyState v-else-if="!loading" title="暂无文章" description="还没有已发布的文章。" />
</template>
