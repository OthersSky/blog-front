<script setup lang="ts">
import { CalendarDays, Eye, MessageCircle } from 'lucide-vue-next';

import type { ArticleListItem } from '@/types/blog';
import { articleImageSrc, useArticleImageFallback } from '@/utils/imageFallback';

defineProps<{
  article: ArticleListItem;
}>();
</script>

<template>
  <article class="article-card">
    <RouterLink :to="{ name: 'article-detail', params: { id: article.id } }" class="article-cover">
      <img :src="articleImageSrc(article.coverImage)" :alt="article.title" @error="useArticleImageFallback" />
    </RouterLink>
    <div class="article-card-body">
      <div class="meta-row">
        <span>{{ article.categoryName }}</span>
        <span><CalendarDays :size="15" aria-hidden="true" />{{ article.publishTime }}</span>
      </div>
      <h2>
        <RouterLink :to="{ name: 'article-detail', params: { id: article.id } }">
          {{ article.title }}
        </RouterLink>
      </h2>
      <p>{{ article.summary }}</p>
      <div class="article-footer">
        <div class="tag-list">
          <RouterLink v-for="tag in article.tags" :key="tag" :to="{ name: 'tags', query: { tag } }">
            {{ tag }}
          </RouterLink>
        </div>
        <div class="metric-row">
          <span><Eye :size="15" aria-hidden="true" />{{ article.viewCount }}</span>
          <span><MessageCircle :size="15" aria-hidden="true" />{{ article.commentCount }}</span>
        </div>
      </div>
    </div>
  </article>
</template>
