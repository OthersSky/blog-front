<script setup lang="ts">
import { computed } from 'vue';

import ArticleCard from '@/components/ArticleCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import { listArticles } from '@/services/blogService';

const result = computed(() => listArticles({ pageSize: 20 }));
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">全部文章</p>
    <h1>文章列表</h1>
    <p>按发布时间展示已发布文章，分类、标签和搜索页面复用同一文章卡片模型。</p>
  </section>

  <div v-if="result.items.length" class="article-stack">
    <ArticleCard v-for="article in result.items" :key="article.id" :article="article" />
  </div>
  <EmptyState v-else title="暂无文章" description="还没有已发布的文章。" />
</template>
