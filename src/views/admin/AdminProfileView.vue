<script setup lang="ts">
import { Save, Upload } from 'lucide-vue-next';
import { onMounted, reactive, ref, watch } from 'vue';

import ErrorState from '@/components/ErrorState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { usePublicBootstrap } from '@/composables/usePublicBootstrap';
import { getProfile, updateProfile, uploadAsset } from '@/services/blogService';
import type { BlogProfile } from '@/types/blog';
import { avatarImageSrc, useAvatarImageFallback } from '@/utils/imageFallback';

const form = reactive({
  nickname: '',
  avatar: '',
  bio: '',
  email: '',
  location: '',
  skillsText: '',
});
const message = ref('');
const avatarInput = ref<HTMLInputElement | null>(null);
const avatarUploading = ref(false);
const { clearPublicBootstrap } = usePublicBootstrap();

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

function chooseAvatarFile() {
  avatarInput.value?.click();
}

async function handleAvatarUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    message.value = '请选择图片文件。';
    input.value = '';
    return;
  }

  avatarUploading.value = true;
  message.value = '';
  try {
    const asset = await uploadAsset(file, 'avatars');
    form.avatar = asset.url;
    message.value = '头像已上传。';
  } catch (caught) {
    message.value = caught instanceof Error ? caught.message : '头像上传失败，请稍后重试。';
  } finally {
    avatarUploading.value = false;
    input.value = '';
  }
}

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
    clearPublicBootstrap();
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
        <div class="cover-upload-row">
          <button class="button secondary" type="button" :disabled="avatarUploading" @click="chooseAvatarFile">
            <Upload :size="16" aria-hidden="true" />
            {{ avatarUploading ? '上传中...' : '选择本地图片' }}
          </button>
          <input ref="avatarInput" class="sr-only" type="file" accept="image/*" @change="handleAvatarUpload" />
          <input v-model="form.avatar" type="text" placeholder="/images/avatar.svg" />
        </div>
        <img class="avatar-upload-preview" :src="avatarImageSrc(form.avatar)" alt="头像预览" @error="useAvatarImageFallback" />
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
