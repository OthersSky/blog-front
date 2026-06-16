<script setup lang="ts">
import { Save } from 'lucide-vue-next';
import { onMounted, reactive, ref, watch } from 'vue';

import ErrorState from '@/components/ErrorState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { getProfile, updateProfile } from '@/services/blogService';
import type { BlogProfile } from '@/types/blog';

const form = reactive({
  nickname: '',
  avatar: '',
  bio: '',
  email: '',
  location: '',
  skillsText: '',
});
const message = ref('');

const {
  data: profile,
  loading,
  error,
  retry,
} = useAsyncState<BlogProfile | null>(() => getProfile(), null);

watch(profile, (value) => {
  if (!value) return;
  Object.assign(form, {
    ...value,
    skillsText: value.skills.join(', '),
  });
});

async function save() {
  message.value = '';
  try {
    await updateProfile({
      nickname: form.nickname.trim(),
      avatar: form.avatar.trim(),
      bio: form.bio.trim(),
      email: form.email.trim(),
      location: form.location.trim(),
      skills: form.skillsText
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
    });
    message.value = '个人信息已保存。';
    await retry();
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '个人信息保存失败，请稍后重试。';
  }
}

onMounted(() => {
  void retry();
});
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>个人信息管理</h1>
      <p>维护前台关于我页面展示的博主资料。</p>
    </div>
    <ErrorState v-if="error" :message="error" @retry="retry" />
    <form v-else-if="!loading" class="admin-form" @submit.prevent="save">
      <label>
        昵称
        <input v-model="form.nickname" type="text" />
      </label>
      <label>
        邮箱
        <input v-model="form.email" type="email" />
      </label>
      <label>
        所在地
        <input v-model="form.location" type="text" />
      </label>
      <label>
        头像 URL
        <input v-model="form.avatar" type="text" placeholder="/images/avatar.svg" />
      </label>
      <label class="full-field">
        个人简介
        <textarea v-model="form.bio" rows="3" />
      </label>
      <label class="full-field">
        技能标签
        <input v-model="form.skillsText" type="text" />
      </label>
      <p v-if="message" class="form-message">{{ message }}</p>
      <button class="button primary" type="submit">
        <Save :size="16" aria-hidden="true" />
        保存资料
      </button>
    </form>
  </section>
</template>
