<script setup lang="ts">
import { computed, onMounted } from 'vue';

import ErrorState from '@/components/ErrorState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { listAdminArticles, listCategories, listComments, listTags } from '@/services/blogService';
import type { Article, BlogCategory, BlogComment, BlogTag } from '@/types/blog';

interface DashboardData {
  articles: Article[];
  categories: BlogCategory[];
  tags: BlogTag[];
  comments: BlogComment[];
}

const {
  data,
  loading,
  error,
  retry,
} = useAsyncState<DashboardData>(loadDashboard, {
  articles: [],
  categories: [],
  tags: [],
  comments: [],
});

const articles = computed(() => data.value.articles);
const categories = computed(() => data.value.categories);
const tags = computed(() => data.value.tags);
const comments = computed(() => data.value.comments);
const stats = computed(() => [
  { label: '文章总数', value: articles.value.length },
  { label: '已发布', value: articles.value.filter((article) => article.status === 'published').length },
  { label: '分类总数', value: categories.value.length },
  { label: '标签总数', value: tags.value.length },
  { label: '待审评论', value: comments.value.filter((comment) => comment.status === 'pending').length },
]);

async function loadDashboard(): Promise<DashboardData> {
  const [articleResult, categoryResult, tagResult, commentResult] = await Promise.all([
    listAdminArticles({ pageSize: 100 }),
    listCategories(),
    listTags(),
    listComments(),
  ]);

  return {
    articles: articleResult.items,
    categories: categoryResult,
    tags: tagResult,
    comments: commentResult,
  };
}

onMounted(() => {
  void retry();
});
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>后台首页</h1>
      <p>查看博客内容概况，并从左侧进入具体管理模块。</p>
    </div>
    <ErrorState v-if="error" :message="error" @retry="retry" />
    <div v-else-if="!loading" class="stats-grid">
      <article v-for="stat in stats" :key="stat.label" class="stat-card">
        <span>{{ stat.label }}</span>
        <strong>{{ stat.value }}</strong>
      </article>
    </div>
  </section>
</template>
