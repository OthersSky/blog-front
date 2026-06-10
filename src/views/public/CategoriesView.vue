<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import ArticleCard from '@/components/ArticleCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import { listArticles, listCategories } from '@/services/blogService';

const route = useRoute();
const router = useRouter();
const categories = computed(() => listCategories());
const selectedId = ref<number | undefined>();

watchEffect(() => {
  const queryId = Number(route.query.categoryId);
  selectedId.value = Number.isFinite(queryId) && queryId > 0 ? queryId : categories.value[0]?.id;
});

const articles = computed(() => listArticles({ categoryId: selectedId.value, pageSize: 20 }).items);
const selectedCategory = computed(() => categories.value.find((category) => category.id === selectedId.value));

function chooseCategory(id: number) {
  router.push({ name: 'categories', query: { categoryId: id } });
}
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">分类浏览</p>
    <h1>按分类筛选文章</h1>
  </section>

  <div class="category-layout">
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
