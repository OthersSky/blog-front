<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import ArticleCard from '@/components/ArticleCard.vue';
import ErrorState from '@/components/ErrorState.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { listArticles, listCategories } from '@/services/blogService';
import type { ArticleListItem, BlogCategory } from '@/types/blog';

const route = useRoute();
const router = useRouter();
const selectedId = ref<number | undefined>();

interface CategoryPageData {
  categories: BlogCategory[];
  articles: ArticleListItem[];
}

const {
  data: pageData,
  loading,
  error,
  retry,
} = useAsyncState<CategoryPageData>(loadCategoryPage, {
  categories: [],
  articles: [],
});

const categories = computed(() => pageData.value.categories);
const articles = computed(() => pageData.value.articles);
const selectedCategory = computed(() => categories.value.find((category) => category.id === selectedId.value));

async function loadCategoryPage(): Promise<CategoryPageData> {
  const categoryResult = await listCategories();
  const queryId = Number(route.query.categoryId);
  selectedId.value = Number.isFinite(queryId) && queryId > 0 ? queryId : categoryResult[0]?.id;
  const articleResult = await listArticles({ categoryId: selectedId.value, pageSize: 20 });
  return { categories: categoryResult, articles: articleResult.items };
}

watch(
  () => route.query.categoryId,
  () => {
    void retry();
  },
  { immediate: true },
);

function chooseCategory(id: number) {
  router.push({ name: 'categories', query: { categoryId: id } });
}
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">分类浏览</p>
    <h1>按分类筛选文章</h1>
  </section>

  <ErrorState v-if="error" :message="error" @retry="retry" />
  <div v-else-if="!loading" class="category-layout">
    <aside class="category-list">
      <button
        v-for="category in categories"
        :key="category.id"
        type="button"
        :class="{ active: category.id === selectedId }"
        @click="chooseCategory(category.id)"
      >
        <span>{{ category.name }}</span>
        <span>{{ category.articleCount }}</span>
      </button>
    </aside>
    <section class="article-stack">
      <div class="section-heading">
        <h2>{{ selectedCategory?.name }}</h2>
        <p>{{ selectedCategory?.description }}</p>
      </div>
      <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
      <EmptyState v-if="!articles.length" title="该分类暂无文章" description="请选择其他分类查看。" />
    </section>
  </div>
</template>
