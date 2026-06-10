<script setup lang="ts">
import { computed } from 'vue';

import { listAdminArticles, listCategories, listComments, listTags } from '@/services/blogService';

const articles = computed(() => listAdminArticles({ pageSize: 100 }).items);
const categories = computed(() => listCategories());
const tags = computed(() => listTags());
const comments = computed(() => listComments());
const stats = computed(() => [
  { label: '文章总数', value: articles.value.length },
  { label: '已发布', value: articles.value.filter((article) => article.status === 'published').length },
  { label: '分类总数', value: categories.value.length },
  { label: '标签总数', value: tags.value.length },
  { label: '待审评论', value: comments.value.filter((comment) => comment.status === 'pending').length },
]);
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>后台首页</h1>
      <p>查看博客内容概况，并从左侧进入具体管理模块。</p>
    </div>
    <div class="stats-grid">
      <article v-for="stat in stats" :key="stat.label" class="stat-card">
        <span>{{ stat.label }}</span>
        <strong>{{ stat.value }}</strong>
      </article>
    </div>
  </section>
</template>
