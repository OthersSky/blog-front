<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next';
import { computed, ref } from 'vue';

import { deleteComment, getArticle, listComments, updateCommentStatus } from '@/services/blogService';
import type { CommentStatus } from '@/types/blog';

const refreshKey = ref(0);
const comments = computed(() => {
  Number(refreshKey.value);
  return listComments();
});

function articleTitle(articleId: number) {
  return getArticle(articleId)?.title ?? '文章已删除';
}

function changeStatus(id: number, status: CommentStatus) {
  updateCommentStatus(id, status);
  refreshKey.value += 1;
}

function remove(id: number) {
  deleteComment(id);
  refreshKey.value += 1;
}
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>评论管理</h1>
      <p>审核、隐藏或删除用户评论。</p>
    </div>
    <div class="table-wrap">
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
