<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import ArticleCard from '@/components/ArticleCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import { listArticles, listTags } from '@/services/blogService';

const route = useRoute();
const router = useRouter();
const tags = computed(() => listTags());
const selectedTag = ref('');

watchEffect(() => {
  selectedTag.value = String(route.query.tag ?? tags.value[0]?.name ?? '');
});

const articles = computed(() => listArticles({ tag: selectedTag.value, pageSize: 20 }).items);

function chooseTag(tag: string) {
  router.push({ name: 'tags', query: { tag } });
}
</script>

<template>
  <section class="page-heading">
    <p class="eyebrow">标签浏览</p>
    <h1>标签云</h1>
  </section>
  <div class="tag-cloud">
    <button v-for="tag in tags" :key="tag.id" type="button" :class="{ active: tag.name === selectedTag }" @click="chooseTag(tag.name)">
      {{ tag.name }} · {{ tag.articleCount }}
    </button>
  </div>
  <section class="article-stack">
    <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
    <EmptyState v-if="!articles.length" title="该标签暂无文章" description="请选择其他标签查看。" />
  </section>
</template>
