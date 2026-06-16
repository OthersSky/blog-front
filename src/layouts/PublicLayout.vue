<script setup lang="ts">
import { BookOpen, Moon, Search, Settings, Sun } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { listArticles, listCategories, listTags } from '@/services/blogService';
import type { ArticleListItem, BlogCategory, BlogTag } from '@/types/blog';

const route = useRoute();
const router = useRouter();
const keyword = ref('');
type NavFilter = 'category' | 'tag' | 'year';
type ThemeMode = 'light' | 'dark';

const openFilter = ref<NavFilter | null>(null);
const lockedFilter = ref<NavFilter | null>(null);
const themeMode = ref<ThemeMode>('light');
let closeFilterTimer: number | undefined;
const articles = ref<ArticleListItem[]>([]);
const categories = ref<BlogCategory[]>([]);
const tags = ref<BlogTag[]>([]);
const selectedCategoryId = computed(() => Number(route.query.categoryId) || undefined);
const selectedTags = computed(() => parseTagQuery(route.query.tag));
const selectedYear = computed(() => String(route.query.year ?? ''));
const isDarkTheme = computed(() => themeMode.value === 'dark');
const archiveYears = computed(() => {
  const counts = new Map<string, number>();
  for (const article of articles.value) {
    const year = article.publishTime.slice(0, 4);
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
});

function homeQuery(patch: Record<string, string | number | undefined>) {
  return {
    name: 'home',
    query: {
      ...route.query,
      ...patch,
    },
  };
}

function parseTagQuery(value: unknown) {
  const rawValue = Array.isArray(value) ? value.join(',') : String(value ?? '');
  return rawValue
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function tagQuery(tag: string) {
  const nextTags = selectedTags.value.includes(tag)
    ? selectedTags.value.filter((selectedTag) => selectedTag !== tag)
    : [...selectedTags.value, tag];

  return homeQuery({ tag: nextTags.length ? nextTags.join(',') : undefined });
}

function submitSearch() {
  const query = keyword.value.trim();
  router.push({ name: 'home', query: query ? { q: query } : {} });
}

function openNavFilter(filter: NavFilter) {
  cancelCloseNavFilter();
  if (lockedFilter.value) return;
  openFilter.value = filter;
}

function cancelCloseNavFilter() {
  if (closeFilterTimer) {
    window.clearTimeout(closeFilterTimer);
    closeFilterTimer = undefined;
  }
}

function scheduleCloseNavFilter() {
  cancelCloseNavFilter();
  if (lockedFilter.value) return;

  closeFilterTimer = window.setTimeout(() => {
    if (!lockedFilter.value) {
      openFilter.value = null;
    }
    closeFilterTimer = undefined;
  }, 120);
}

function selectNavFilter() {
  cancelCloseNavFilter();
  lockedFilter.value = null;
  openFilter.value = null;
}

function toggleNavFilter(filter: NavFilter) {
  cancelCloseNavFilter();
  if (lockedFilter.value === filter) {
    lockedFilter.value = null;
    openFilter.value = null;
    return;
  }

  lockedFilter.value = filter;
  openFilter.value = filter;
}

function applyTheme(mode: ThemeMode) {
  themeMode.value = mode;
  document.documentElement.dataset.theme = mode;
  localStorage.setItem('blog-theme', mode);
}

function toggleTheme() {
  applyTheme(isDarkTheme.value ? 'light' : 'dark');
}

async function loadNavData() {
  const [articleResult, categoryResult, tagResult] = await Promise.all([listArticles({ pageSize: 1000 }), listCategories(), listTags()]);
  articles.value = articleResult.items;
  categories.value = categoryResult;
  tags.value = tagResult;
}

onMounted(() => {
  const savedTheme = localStorage.getItem('blog-theme');
  const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : preferredTheme);
  void loadNavData().catch(() => {
    articles.value = [];
    categories.value = [];
    tags.value = [];
  });
});
</script>

<template>
  <div class="site-shell">
    <header class="public-header">
      <RouterLink class="brand" :to="{ name: 'home' }">
        <BookOpen :size="24" aria-hidden="true" />
        <span>Outcast's Blog</span>
      </RouterLink>
      <nav class="public-nav" aria-label="前台导航">
        <RouterLink :to="{ name: 'home' }">首页</RouterLink>
        <details
          class="nav-filter-menu"
          :class="{ active: selectedCategoryId, locked: lockedFilter === 'category' }"
          :open="openFilter === 'category'"
          @mouseenter="openNavFilter('category')"
          @mouseleave="scheduleCloseNavFilter"
        >
          <summary @click.prevent="toggleNavFilter('category')">
            <span>分类</span>
          </summary>
          <div class="nav-filter-panel compact category-panel" @mouseenter="cancelCloseNavFilter" @mouseleave="scheduleCloseNavFilter">
            <RouterLink :to="homeQuery({ categoryId: undefined })" :class="{ active: !selectedCategoryId }" @click="selectNavFilter">全部分类</RouterLink>
            <RouterLink
              v-for="category in categories"
              :key="category.id"
              :to="homeQuery({ categoryId: category.id })"
              :class="{ active: selectedCategoryId === category.id }"
              @click="selectNavFilter"
            >
              {{ category.name }}
            </RouterLink>
          </div>
        </details>
        <details
          class="nav-filter-menu"
          :class="{ active: selectedTags.length, locked: lockedFilter === 'tag' }"
          :open="openFilter === 'tag'"
          @mouseenter="openNavFilter('tag')"
          @mouseleave="scheduleCloseNavFilter"
        >
          <summary @click.prevent="toggleNavFilter('tag')">
            <span>标签</span>
          </summary>
          <div class="nav-filter-panel compact tag-panel" @mouseenter="cancelCloseNavFilter" @mouseleave="scheduleCloseNavFilter">
            <RouterLink :to="homeQuery({ tag: undefined })" :class="{ active: !selectedTags.length }" @click="selectNavFilter">全部标签</RouterLink>
            <RouterLink v-for="tag in tags" :key="tag.id" :to="tagQuery(tag.name)" :class="{ active: selectedTags.includes(tag.name) }" @click="selectNavFilter">
              {{ tag.name }}
            </RouterLink>
          </div>
        </details>
        <details
          class="nav-filter-menu"
          :class="{ active: selectedYear, locked: lockedFilter === 'year' }"
          :open="openFilter === 'year'"
          @mouseenter="openNavFilter('year')"
          @mouseleave="scheduleCloseNavFilter"
        >
          <summary @click.prevent="toggleNavFilter('year')">
            <span>年份</span>
          </summary>
          <div class="nav-filter-panel compact year-panel" @mouseenter="cancelCloseNavFilter" @mouseleave="scheduleCloseNavFilter">
            <RouterLink :to="homeQuery({ year: undefined })" :class="{ active: !selectedYear }" @click="selectNavFilter">全部年份</RouterLink>
            <RouterLink v-for="[year, count] in archiveYears" :key="year" :to="homeQuery({ year })" :class="{ active: selectedYear === year }" @click="selectNavFilter">
              {{ year }} · {{ count }}
            </RouterLink>
          </div>
        </details>
      </nav>
      <form class="search-box" role="search" @submit.prevent="submitSearch">
        <Search :size="18" aria-hidden="true" />
        <input v-model="keyword" type="search" aria-label="搜索文章" placeholder="搜索文章" />
      </form>
      <button class="icon-button theme-toggle" type="button" :aria-label="isDarkTheme ? '切换到日间模式' : '切换到夜间模式'" @click="toggleTheme">
        <Sun v-if="isDarkTheme" :size="20" aria-hidden="true" />
        <Moon v-else :size="20" aria-hidden="true" />
      </button>
      <RouterLink class="icon-link login-entry" :to="{ name: 'admin-dashboard' }" aria-label="进入后台">
        <Settings :size="20" aria-hidden="true" />
      </RouterLink>
    </header>

    <main class="public-main">
      <RouterView />
    </main>
  </div>
</template>
