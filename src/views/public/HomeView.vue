<script setup lang="ts">
import { CalendarDays, ChevronRight, Eye, MessageCircle } from 'lucide-vue-next';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { getProfile, listArticles, listCategories, listTags } from '@/services/blogService';

const route = useRoute();
const selectedCategoryId = computed(() => Number(route.query.categoryId) || undefined);
const selectedTags = computed(() => parseTagQuery(route.query.tag));
const selectedYear = computed(() => String(route.query.year ?? ''));
const keyword = computed(() => String(route.query.q ?? '').trim());
const allPublished = computed(() => listArticles({ pageSize: 1000 }).items);
const categories = computed(() => listCategories());
const tags = computed(() => listTags());
const profile = computed(() => getProfile());
const filteredArticles = computed(() =>
  listArticles({
    pageSize: 1000,
    categoryId: selectedCategoryId.value,
    tag: selectedTags.value.length ? selectedTags.value : undefined,
    year: selectedYear.value || undefined,
    keyword: keyword.value || undefined,
  }).items,
);
const archiveYears = computed(() => {
  const counts = new Map<string, number>();
  for (const article of allPublished.value) {
    const year = article.publishTime.slice(0, 4);
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
});

function parseTagQuery(value: unknown) {
  const rawValue = Array.isArray(value) ? value.join(',') : String(value ?? '');
  return rawValue
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function homeQuery(patch: Record<string, string | number | undefined>) {
  return {
    name: 'home',
    query: {
      ...route.query,
      ...patch,
    },
  };
}

function tagQuery(tag: string) {
  const nextTags = selectedTags.value.includes(tag)
    ? selectedTags.value.filter((selectedTag) => selectedTag !== tag)
    : [...selectedTags.value, tag];

  return homeQuery({ tag: nextTags.length ? nextTags.join(',') : undefined });
}
</script>

<template>
  <section class="single-home">
    <aside class="single-left">
      <section class="panel filter-panel category-filter">
        <RouterLink :to="homeQuery({ categoryId: undefined })" :class="{ active: !selectedCategoryId }" class="count-row">
          <span>全部分类</span>
          <span>{{ allPublished.length }}</span>
        </RouterLink>
        <RouterLink
          v-for="category in categories"
          :key="category.id"
          :to="homeQuery({ categoryId: category.id })"
          :class="{ active: selectedCategoryId === category.id }"
          class="count-row"
        >
          <span>{{ category.name }}</span>
          <span>{{ category.articleCount }}</span>
        </RouterLink>
      </section>
    </aside>

    <section class="single-center">
      <nav class="single-tagbar" aria-label="标签筛选">
        <RouterLink :to="homeQuery({ tag: undefined })" :class="{ active: !selectedTags.length }">全部</RouterLink>
        <RouterLink v-for="tag in tags" :key="tag.id" :to="tagQuery(tag.name)" :class="{ active: selectedTags.includes(tag.name) }">
          {{ tag.name }}
        </RouterLink>
      </nav>

      <section class="single-article-list">
        <RouterLink v-for="article in filteredArticles" :key="article.id" :to="{ name: 'article-detail', params: { id: article.id } }" class="single-article-card">
          <div>
            <h2>{{ article.title }}</h2>
            <p class="single-article-summary">{{ article.summary }}</p>
            <div class="single-card-tags" aria-label="文章标签">
              <span v-for="tag in article.tags" :key="tag" class="article-tag-pill" :class="{ active: selectedTags.includes(tag) }">
                {{ tag }}
              </span>
            </div>
            <div class="single-card-meta">
              <p class="meta-row">{{ article.categoryName }} · {{ article.publishTime }}</p>
              <div class="metric-row">
                <span>ID: blogger</span>
                <span><Eye :size="15" aria-hidden="true" />阅读 {{ article.viewCount }}</span>
                <span><MessageCircle :size="15" aria-hidden="true" />评论 {{ article.commentCount }}</span>
              </div>
            </div>
          </div>
          <img :src="article.coverImage" :alt="article.title" />
        </RouterLink>
        <div v-if="!filteredArticles.length" class="empty-state">
          <h2>没有匹配文章</h2>
          <p>请调整分类、标签、年份或搜索关键词。</p>
        </div>
      </section>
    </section>

    <aside class="single-right">
      <section class="profile-panel compact-profile">
        <img :src="profile.avatar" :alt="profile.nickname" />
        <strong>ID: blogger</strong>
        <p>{{ profile.bio }}</p>
        <dl class="profile-stats">
          <div>
            <dt>文章</dt>
            <dd>{{ allPublished.length }}</dd>
          </div>
          <div>
            <dt>分类</dt>
            <dd>{{ categories.length }}</dd>
          </div>
          <div>
            <dt>标签</dt>
            <dd>{{ tags.length }}</dd>
          </div>
        </dl>
      </section>
      <section class="panel filter-panel year-filter">
        <h2><CalendarDays :size="18" aria-hidden="true" /> 按年份浏览</h2>
        <RouterLink :to="homeQuery({ year: undefined })" :class="{ active: !selectedYear }" class="year-row">
          <span>
            <strong>全部年份</strong>
            <small>{{ allPublished.length }} 篇文章</small>
          </span>
          <ChevronRight :size="16" aria-hidden="true" />
        </RouterLink>
        <RouterLink v-for="[year, count] in archiveYears" :key="year" :to="homeQuery({ year })" :class="{ active: selectedYear === year }" class="year-row">
          <span>
            <strong>{{ year }}</strong>
            <small>{{ count }} 篇文章</small>
          </span>
          <ChevronRight :size="16" aria-hidden="true" />
        </RouterLink>
      </section>
    </aside>
  </section>
</template>
