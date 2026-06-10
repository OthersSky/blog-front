<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import ArticleCard from '@/components/ArticleCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import { listArticles } from '@/services/blogService';

const route = useRoute();
const keyword = computed(() => String(route.query.q ?? '').trim());
const articles = computed(() => listArticles({ keyword: keyword.value, pageSize: 20 }).items);
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">搜索结果</p>
    <h1>{{ keyword ? `“${keyword}”` : '请输入关键词' }}</h1>
  </section>
  <div v-if="articles.length" class="article-stack">
    <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
  </div>
  <EmptyState v-else title="没有匹配文章" description="换一个关键词再试。" />
</template>
