<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import ArticleCard from '@/components/ArticleCard.vue';
import ErrorState from '@/components/ErrorState.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { listArticles, listTags } from '@/services/blogService';
import type { ArticleListItem, BlogTag } from '@/types/blog';

const route = useRoute();
const router = useRouter();
const selectedTag = ref('');

interface TagPageData {
  tags: BlogTag[];
  articles: ArticleListItem[];
}

const {
  data: pageData,
  loading,
  error,
  retry,
} = useAsyncState<TagPageData>(loadTagPage, {
  tags: [],
  articles: [],
});

const tags = computed(() => pageData.value.tags);
const articles = computed(() => pageData.value.articles);

async function loadTagPage(): Promise<TagPageData> {
  const tagResult = await listTags();
  selectedTag.value = String(route.query.tag ?? tagResult[0]?.name ?? '');
  const articleResult = await listArticles({ tag: selectedTag.value, pageSize: 20 });
  return { tags: tagResult, articles: articleResult.items };
}

watch(
  () => route.query.tag,
  () => {
    void retry();
  },
  { immediate: true },
);

function chooseTag(tag: string) {
  router.push({ name: 'tags', query: { tag } });
}
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">标签浏览</p>
    <h1>标签云</h1>
  </section>
  <ErrorState v-if="error" :message="error" @retry="retry" />
  <div v-else class="tag-cloud">
    <button v-for="tag in tags" :key="tag.id" type="button" :class="{ active: tag.name === selectedTag }" @click="chooseTag(tag.name)">
      {{ tag.name }} · {{ tag.articleCount }}
    </button>
  </div>
  <section v-if="!loading && !error" class="article-stack">
    <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
    <EmptyState v-if="!articles.length" title="该标签暂无文章" description="请选择其他标签查看。" />
  </section>
</template>
