<script setup lang="ts">
import { Edit, Plus, Trash2 } from 'lucide-vue-next';
import { computed, ref } from 'vue';

import { createTag, deleteTag, listTags, updateTag } from '@/services/blogService';

const refreshKey = ref(0);
const editingId = ref<number | null>(null);
const name = ref('');
const message = ref('');
const tags = computed(() => {
  Number(refreshKey.value);
  return listTags();
});

function save() {
  message.value = '';
  if (!name.value.trim()) {
    message.value = '标签名称不能为空。';
    return;
  }
  if (editingId.value) updateTag(editingId.value, name.value);
  else createTag(name.value);
  editingId.value = null;
  name.value = '';
  refreshKey.value += 1;
}

function edit(tag: { id: number; name: string }) {
  editingId.value = tag.id;
  name.value = tag.name;
}

function remove(id: number) {
  deleteTag(id);
  refreshKey.value += 1;
}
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
    <div class="table-wrap">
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
