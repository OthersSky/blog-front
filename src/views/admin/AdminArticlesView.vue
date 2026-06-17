<script setup lang="ts">
import { Download, Edit, Plus, Search, Trash2, Upload } from 'lucide-vue-next';
import { onMounted, reactive, ref, watch } from 'vue';

import {
  createArticle,
  deleteArticle,
  listAdminArticles,
  listCategories,
  listTags,
  updateArticle,
  uploadAsset,
} from '@/services/blogService';
import { exportArticleToMarkdown, importMarkdownFile } from '@/services/markdownService';
import type { Article, ArticleInput, ArticleStatus, BlogCategory, BlogTag } from '@/types/blog';

const filters = reactive({ keyword: '', categoryId: 0, status: 'all' as ArticleStatus | 'all' });
const editingId = ref<number | null>(null);
const message = ref('');
const loading = ref(false);
const error = ref('');
const categories = ref<BlogCategory[]>([]);
const tags = ref<BlogTag[]>([]);
const articles = ref<Article[]>([]);
const coverInput = ref<HTMLInputElement | null>(null);
const coverUploading = ref(false);

async function loadArticles() {
  const result = await listAdminArticles({
    pageSize: 100,
    keyword: filters.keyword,
    categoryId: filters.categoryId || undefined,
    status: filters.status,
  });
  articles.value = result.items;
}

async function loadAdminData() {
  loading.value = true;
  error.value = '';
  try {
    const [categoryResult, tagResult] = await Promise.all([listCategories(), listTags()]);
    categories.value = categoryResult;
    tags.value = tagResult;
    await loadArticles();
    if (!editingId.value && !categories.value.some((category) => category.id === form.categoryId)) {
      form.categoryId = categories.value[0]?.id ?? 1;
    }
  } catch (caught) {
    error.value = caught instanceof Error ? caught.message : '文章数据加载失败，请稍后重试。';
  } finally {
    loading.value = false;
  }
}

const blankForm = (): ArticleInput => ({
  title: '',
  summary: '',
  content: '',
  coverImage: '/images/cover-frontend.svg',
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

async function saveArticle() {
  message.value = '';
  if (!form.title.trim() || !form.summary.trim() || !form.content.trim()) {
    message.value = '标题、摘要和内容不能为空。';
    return;
  }
  form.tags = tagText.value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
  try {
    if (editingId.value) {
      await updateArticle(editingId.value, form);
      message.value = '文章已更新。';
    } else {
      await createArticle(form);
      message.value = '文章已新增。';
    }
    resetForm();
    await loadAdminData();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '文章保存失败，请稍后重试。';
  }
}

async function removeArticle(id: number) {
  message.value = '';
  try {
    await deleteArticle(id);
    await loadAdminData();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '文章删除失败，请稍后重试。';
  }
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

function chooseCoverFile() {
  coverInput.value?.click();
}

async function handleCoverUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    message.value = '请选择图片文件。';
    input.value = '';
    return;
  }

  coverUploading.value = true;
  message.value = '';
  try {
    const asset = await uploadAsset(file, 'covers');
    form.coverImage = asset.url;
    message.value = '封面图片已上传。';
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '封面图片上传失败，请稍后重试。';
  } finally {
    coverUploading.value = false;
    input.value = '';
  }
}

resetForm();

onMounted(() => {
  void loadAdminData();
});

watch(
  filters,
  () => {
    void loadArticles().catch((caught) => {
      error.value = caught instanceof Error ? caught.message : '文章数据加载失败，请稍后重试。';
    });
  },
  { deep: true },
);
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
        封面图片
        <div class="cover-upload-row">
          <button class="button secondary" type="button" :disabled="coverUploading" @click="chooseCoverFile">
            <Upload :size="16" aria-hidden="true" />
            {{ coverUploading ? '上传中...' : '选择本地图片' }}
          </button>
          <input ref="coverInput" class="sr-only" type="file" accept="image/*" @change="handleCoverUpload" />
          <input v-model="form.coverImage" type="text" placeholder="/images/cover-frontend.svg" />
        </div>
        <img v-if="form.coverImage" class="cover-upload-preview" :src="form.coverImage" alt="文章封面预览" />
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

    <div v-if="error" class="empty-state" role="alert">
      <h2>加载失败</h2>
      <p>{{ error }}</p>
      <button class="button secondary" type="button" @click="loadAdminData">重试</button>
    </div>
    <div v-else-if="!loading" class="table-wrap">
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
