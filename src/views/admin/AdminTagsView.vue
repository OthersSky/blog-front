<script setup lang="ts">
import { Edit, Plus, Trash2 } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';

import ErrorState from '@/components/ErrorState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { createTag, deleteTag, listTags, updateTag } from '@/services/blogService';
import type { BlogTag } from '@/types/blog';

const editingId = ref<number | null>(null);
const name = ref('');
const message = ref('');
const {
  data: tags,
  loading,
  error,
  retry,
} = useAsyncState<BlogTag[]>(() => listTags(), []);

async function save() {
  message.value = '';
  if (!name.value.trim()) {
    message.value = '标签名称不能为空。';
    return;
  }
  try {
    if (editingId.value) await updateTag(editingId.value, name.value);
    else await createTag(name.value);
    editingId.value = null;
    name.value = '';
    await retry();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '标签保存失败，请稍后重试。';
  }
}

function edit(tag: { id: number; name: string }) {
  editingId.value = tag.id;
  name.value = tag.name;
}

async function remove(id: number) {
  try {
    await deleteTag(id);
    await retry();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '标签删除失败，请稍后重试。';
  }
}

onMounted(() => {
  void retry();
});
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>标签管理</h1>
      <p>维护文章标签；删除标签会同步从文章中移除该标签。</p>
    </div>
    <form class="admin-form compact" @submit.prevent="save">
      <label>
        标签名称
        <input v-model="name" type="text" />
      </label>
      <button class="button primary" type="submit">
        <Plus v-if="!editingId" :size="16" aria-hidden="true" />
        <Edit v-else :size="16" aria-hidden="true" />
        {{ editingId ? '保存标签' : '新增标签' }}
      </button>
      <p v-if="message" class="form-message">{{ message }}</p>
    </form>
    <ErrorState v-if="error" :message="error" @retry="retry" />
    <div v-else-if="!loading" class="table-wrap">
      <table>
        <thead><tr><th>名称</th><th>文章数</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="tag in tags" :key="tag.id">
            <td>{{ tag.name }}</td>
            <td>{{ tag.articleCount }}</td>
            <td class="table-actions">
              <button class="icon-button" type="button" aria-label="编辑标签" @click="edit(tag)"><Edit :size="16" /></button>
              <button class="icon-button danger" type="button" aria-label="删除标签" @click="remove(tag.id)"><Trash2 :size="16" /></button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
