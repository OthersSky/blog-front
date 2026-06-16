<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';

import ErrorState from '@/components/ErrorState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { deleteComment, listAdminArticles, listComments, updateCommentStatus } from '@/services/blogService';
import type { BlogComment, CommentStatus } from '@/types/blog';

interface CommentsData {
  comments: BlogComment[];
  articleTitles: Map<number, string>;
}

const message = ref('');
const {
  data,
  loading,
  error,
  retry,
} = useAsyncState<CommentsData>(loadComments, {
  comments: [],
  articleTitles: new Map<number, string>(),
});

const comments = computed(() => data.value.comments);

function articleTitle(articleId: number) {
  return data.value.articleTitles.get(articleId) ?? '文章已删除';
}

async function loadComments(): Promise<CommentsData> {
  const [commentResult, articleResult] = await Promise.all([listComments(), listAdminArticles({ pageSize: 1000, status: 'all' })]);
  return {
    comments: commentResult,
    articleTitles: new Map(articleResult.items.map((article) => [article.id, article.title])),
  };
}

async function changeStatus(id: number, status: CommentStatus) {
  message.value = '';
  try {
    await updateCommentStatus(id, status);
    await retry();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '评论状态更新失败，请稍后重试。';
  }
}

async function remove(id: number) {
  message.value = '';
  try {
    await deleteComment(id);
    await retry();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '评论删除失败，请稍后重试。';
  }
}

onMounted(() => {
  void retry();
});
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>评论管理</h1>
      <p>审核、隐藏或删除用户评论。</p>
    </div>
    <p v-if="message" class="form-message">{{ message }}</p>
    <ErrorState v-if="error" :message="error" @retry="retry" />
    <div v-else-if="!loading" class="table-wrap">
      <table>
        <thead><tr><th>评论用户</th><th>评论内容</th><th>所属文章</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="comment in comments" :key="comment.id">
            <td>{{ comment.nickname }}</td>
            <td>{{ comment.content }}</td>
            <td>{{ articleTitle(comment.articleId) }}</td>
            <td>
              <select :value="comment.status" @change="changeStatus(comment.id, ($event.target as HTMLSelectElement).value as CommentStatus)">
                <option value="pending">待审核</option>
                <option value="visible">显示</option>
                <option value="hidden">隐藏</option>
              </select>
            </td>
            <td>
              <button class="icon-button danger" type="button" aria-label="删除评论" @click="remove(comment.id)">
                <Trash2 :size="16" aria-hidden="true" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
