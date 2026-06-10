<script setup lang="ts">
import { Save } from 'lucide-vue-next';
import { reactive, ref } from 'vue';

import { getProfile, updateProfile } from '@/services/blogService';

const saved = getProfile();
const form = reactive({ ...saved, skillsText: saved.skills.join(', ') });
const message = ref('');

function save() {
  updateProfile({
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
}
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <h1>个人信息管理</h1>
      <p>维护前台关于我页面展示的博主资料。</p>
    </div>
    <form class="admin-form" @submit.prevent="save">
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
        <input v-model="form.avatar" type="url" />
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
