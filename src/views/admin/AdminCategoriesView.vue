<script setup lang="ts">
import { Edit, Plus, Trash2 } from 'lucide-vue-next';
import { onMounted, reactive, ref } from 'vue';

import ErrorState from '@/components/ErrorState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { createCategory, deleteCategory, listCategories, updateCategory } from '@/services/blogService';
import type { BlogCategory } from '@/types/blog';

const editingId = ref<number | null>(null);
const message = ref('');
const form = reactive({ name: '', description: '' });
const {
  data: categories,
  loading,
  error,
  retry,
} = useAsyncState<BlogCategory[]>(() => listCategories(), []);

function reset() {
  editingId.value = null;
  form.name = '';
  form.description = '';
}

async function save() {
  message.value = '';
  if (!form.name.trim()) {
    message.value = '分类名称不能为空。';
    return;
  }
  try {
    if (editingId.value) await updateCategory(editingId.value, form.name, form.description);
    else await createCategory(form.name, form.description);
    reset();
    await retry();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '分类保存失败，请稍后重试。';
  }
}

function edit(category: { id: number; name: string; description: string }) {
  editingId.value = category.id;
  form.name = category.name;
  form.description = category.description;
}

async function remove(id: number) {
  try {
    message.value = (await deleteCategory(id)) ? '分类已删除。' : '有关联文章的分类不能删除。';
    await retry();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '分类删除失败，请稍后重试。';
  }
}

onMounted(() => {
  void retry();
});
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>分类管理</h1>
      <p>维护文章分类，已关联文章的分类禁止删除。</p>
    </div>
    <form class="admin-form compact" @submit.prevent="save">
      <label>
        分类名称
        <input v-model="form.name" type="text" />
      </label>
      <label>
        描述
        <input v-model="form.description" type="text" />
      </label>
      <button class="button primary" type="submit">
        <Plus v-if="!editingId" :size="16" aria-hidden="true" />
        <Edit v-else :size="16" aria-hidden="true" />
        {{ editingId ? '保存分类' : '新增分类' }}
      </button>
      <button class="button ghost" type="button" @click="reset">清空</button>
      <p v-if="message" class="form-message">{{ message }}</p>
    </form>
    <ErrorState v-if="error" :message="error" @retry="retry" />
    <div v-else-if="!loading" class="table-wrap">
      <table>
        <thead><tr><th>名称</th><th>描述</th><th>文章数</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="category in categories" :key="category.id">
            <td>{{ category.name }}</td>
            <td>{{ category.description }}</td>
            <td>{{ category.articleCount }}</td>
            <td class="table-actions">
              <button class="icon-button" type="button" aria-label="编辑分类" @click="edit(category)"><Edit :size="16" /></button>
              <button class="icon-button danger" type="button" aria-label="删除分类" @click="remove(category.id)"><Trash2 :size="16" /></button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
