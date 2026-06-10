<script setup lang="ts">
import { Download, Edit, Plus, Search, Trash2 } from 'lucide-vue-next';
import { computed, reactive, ref } from 'vue';

import {
  createArticle,
  deleteArticle,
  listAdminArticles,
  listCategories,
  listTags,
  updateArticle,
} from '@/services/blogService';
import { exportArticleToMarkdown, importMarkdownFile } from '@/services/markdownService';
import type { Article, ArticleInput, ArticleStatus } from '@/types/blog';

const filters = reactive({ keyword: '', categoryId: 0, status: 'all' as ArticleStatus | 'all' });
const refreshKey = ref(0);
const editingId = ref<number | null>(null);
const message = ref('');
const categories = computed(() => listCategories());
const tags = computed(() => listTags());
const articles = computed(() => {
  Number(refreshKey.value);
  return listAdminArticles({
    pageSize: 100,
    keyword: filters.keyword,
    categoryId: filters.categoryId || undefined,
    status: filters.status,
  }).items;
});

const blankForm = (): ArticleInput => ({
  title: '',
  summary: '',
  content: '',
  coverImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
  categoryId: categories.value[0]?.id ?? 1,
  tags: [],
  status: 'published',
});

const form = reactive<ArticleInput>(blankForm());
const tagText = ref('');

function syncForm(input: ArticleInput) {
  Object.assign(form, input);
  tagText.value = input.tags.join(', ');
}

function resetForm() {
  editingId.value = null;
  syncForm(blankForm());
}

function editArticle(article: Article) {
  editingId.value = article.id;
  syncForm({
    title: article.title,
    summary: article.summary,
    content: article.content,
    coverImage: article.coverImage,
    categoryId: article.categoryId,
    tags: article.tags,
    status: article.status,
  });
}

function saveArticle() {
  message.value = '';
  if (!form.title.trim() || !form.summary.trim() || !form.content.trim()) {
    message.value = '标题、摘要和内容不能为空。';
    return;
  }
  form.tags = tagText.value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (editingId.value) {
    updateArticle(editingId.value, form);
    message.value = '文章已更新。';
  } else {
    createArticle(form);
    message.value = '文章已新增。';
  }
  refreshKey.value += 1;
  resetForm();
}

function removeArticle(id: number) {
  deleteArticle(id);
  refreshKey.value += 1;
}

async function handleMarkdownUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  try {
    form.content = await importMarkdownFile(file);
    message.value = 'Markdown 文件已导入到文章内容。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : 'Markdown 文件读取失败。';
  } finally {
    input.value = '';
  }
}

resetForm();
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>文章管理</h1>
      <p>新增、编辑、删除文章，并设置发布或草稿状态。</p>
    </div>

    <div class="admin-toolbar">
      <label>
        标题
        <input v-model="filters.keyword" type="search" placeholder="搜索标题或摘要" />
      </label>
      <label>
        分类
        <select v-model.number="filters.categoryId">
          <option :value="0">全部</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
        </select>
      </label>
      <label>
        状态
        <select v-model="filters.status">
          <option value="all">全部</option>
          <option value="published">发布</option>
          <option value="draft">草稿</option>
        </select>
      </label>
      <button class="button secondary" type="button">
        <Search :size="16" aria-hidden="true" />
        搜索
      </button>
    </div>

    <form class="admin-form" @submit.prevent="saveArticle">
      <h2>{{ editingId ? '编辑文章' : '新增文章' }}</h2>
      <label>
        标题
        <input v-model="form.title" type="text" />
      </label>
      <label>
        分类
        <select v-model.number="form.categoryId">
          <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
        </select>
      </label>
      <label>
        标签
        <input v-model="tagText" type="text" :placeholder="tags.map((tag) => tag.name).join(', ')" />
      </label>
      <label>
        状态
        <select v-model="form.status">
          <option value="published">发布</option>
          <option value="draft">草稿</option>
        </select>
      </label>
      <label class="full-field">
        封面图
        <input v-model="form.coverImage" type="url" />
      </label>
      <label class="full-field">
        摘要
        <textarea v-model="form.summary" rows="2" />
      </label>
      <label class="full-field">
        Markdown 文件导入
        <input type="file" accept=".md" @change="handleMarkdownUpload" />
      </label>
      <label class="full-field">
        Markdown 内容
        <textarea v-model="form.content" rows="8" />
      </label>
      <p v-if="message" class="form-message">{{ message }}</p>
      <div class="form-actions">
        <button class="button primary" type="submit">
          <Plus v-if="!editingId" :size="16" aria-hidden="true" />
          <Edit v-else :size="16" aria-hidden="true" />
          {{ editingId ? '保存修改' : '新增文章' }}
        </button>
        <button class="button ghost" type="button" @click="resetForm">清空</button>
      </div>
    </form>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>标题</th>
            <th>分类</th>
            <th>标签</th>
            <th>状态</th>
            <th>发布时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="article in articles" :key="article.id">
            <td>{{ article.title }}</td>
            <td>{{ article.categoryName }}</td>
            <td>{{ article.tags.join(', ') }}</td>
            <td><span class="status-pill" :class="article.status">{{ article.status === 'published' ? '发布' : '草稿' }}</span></td>
            <td>{{ article.publishTime }}</td>
            <td class="table-actions">
              <button class="icon-button" type="button" aria-label="编辑文章" @click="editArticle(article)">
                <Edit :size="16" aria-hidden="true" />
              </button>
              <button class="icon-button" type="button" aria-label="导出 Markdown" @click="exportArticleToMarkdown(article)">
                <Download :size="16" aria-hidden="true" />
              </button>
              <button class="icon-button danger" type="button" aria-label="删除文章" @click="removeArticle(article.id)">
                <Trash2 :size="16" aria-hidden="true" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
