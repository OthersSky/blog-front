<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import ErrorState from '@/components/ErrorState.vue';
import EmptyState from '@/components/EmptyState.vue';
import MarkdownRenderer from '@/components/MarkdownRenderer.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { createComment, getArticle, listComments } from '@/services/blogService';
import { exportArticleToMarkdown } from '@/services/markdownService';
import type { Article, BlogComment } from '@/types/blog';
import { articleImageSrc, useArticleImageFallback } from '@/utils/imageFallback';

const route = useRoute();
const articleId = computed(() => Number(route.params.id));

interface ArticleDetailData {
  article: Article | undefined;
  comments: BlogComment[];
}

const {
  data: detailData,
  loading,
  error,
  retry,
} = useAsyncState<ArticleDetailData>(loadDetail, {
  article: undefined,
  comments: [],
});

const article = computed(() => detailData.value.article);
const visibleComments = computed(() => detailData.value.comments.filter((comment) => comment.status === 'visible'));
const form = reactive({ nickname: '', email: '', content: '' });
const message = ref('');

async function loadDetail(): Promise<ArticleDetailData> {
  const [articleResult, comments] = await Promise.all([getArticle(articleId.value), listComments(articleId.value)]);
  return { article: articleResult, comments };
}

async function submitComment() {
  message.value = '';
  if (!form.nickname.trim() || !form.email.trim() || !form.content.trim()) {
    message.value = '请填写昵称、邮箱和评论内容。';
    return;
  }
  try {
    await createComment({ articleId: articleId.value, ...form });
    form.nickname = '';
    form.email = '';
    form.content = '';
    message.value = '评论已提交，等待管理员审核。';
    void retry();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '评论提交失败，请稍后重试。';
  }
}

watch(
  articleId,
  () => {
    void retry();
  },
  { immediate: true },
);
</script>

<template>
  <ErrorState v-if="error" :message="error" @retry="retry" />
  <article v-else-if="article" class="detail-page">
    <nav class="breadcrumb" aria-label="当前位置">
      <RouterLink :to="{ name: 'home' }">首页</RouterLink>
      <span aria-hidden="true">-&gt;</span>
      <span>{{ article.title }}</span>
    </nav>
    <img class="detail-cover" :src="articleImageSrc(article.coverImage)" :alt="article.title" @error="useArticleImageFallback" />
    <div class="detail-header">
      <p class="eyebrow">{{ article.categoryName }}</p>
      <h1>{{ article.title }}</h1>
      <p>{{ article.publishTime }} · {{ article.viewCount }} 次阅读 · {{ article.commentCount }} 条评论</p>
      <div class="tag-list">
        <RouterLink v-for="tag in article.tags" :key="tag" :to="{ name: 'home', query: { tag } }">{{ tag }}</RouterLink>
      </div>
      <button class="button secondary" type="button" @click="exportArticleToMarkdown(article)">导出 Markdown</button>
    </div>
    <div class="article-content">
      <MarkdownRenderer :content="article.content" />
    </div>

    <section class="comments-section">
      <h2>评论留言</h2>
      <div v-if="visibleComments.length" class="comment-list">
        <article v-for="comment in visibleComments" :key="comment.id" class="comment-item">
          <strong>{{ comment.nickname }}</strong>
          <time>{{ comment.createdAt }}</time>
          <p>{{ comment.content }}</p>
        </article>
      </div>
      <EmptyState v-else title="暂无评论" description="成为第一个留言的人。" />

      <form class="comment-form" @submit.prevent="submitComment">
        <label>
          昵称
          <input v-model="form.nickname" type="text" />
        </label>
        <label>
          邮箱
          <input v-model="form.email" type="email" />
        </label>
        <label class="full-field">
          评论内容
          <textarea v-model="form.content" rows="4" />
        </label>
        <p v-if="message" class="form-message">{{ message }}</p>
        <button class="button primary" type="submit">提交评论</button>
      </form>
    </section>
  </article>
  <EmptyState v-else-if="!loading" title="文章不存在" description="请返回文章列表选择其他内容。" />
</template>
