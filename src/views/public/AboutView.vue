<script setup lang="ts">
import { computed, onMounted } from 'vue';

import ErrorState from '@/components/ErrorState.vue';
import { useAsyncState } from '@/composables/useAsyncState';
import { getProfile } from '@/services/blogService';
import type { BlogProfile } from '@/types/blog';
import { avatarImageSrc, useAvatarImageFallback } from '@/utils/imageFallback';

const {
  data: profileData,
  error,
  retry,
} = useAsyncState<BlogProfile | null>(() => getProfile(), null);

const profile = computed(() => profileData.value);

onMounted(() => {
  void retry();
});
</script>

<template>
  <ErrorState v-if="error" :message="error" @retry="retry" />
  <section v-else-if="profile" class="about-page">
    <img :src="avatarImageSrc(profile.avatar)" :alt="profile.nickname" @error="useAvatarImageFallback" />
    <div>
      <p class="eyebrow">关于我</p>
      <h1>{{ profile.nickname }}</h1>
      <p>{{ profile.bio }}</p>
      <dl>
        <div>
          <dt>邮箱</dt>
          <dd>{{ profile.email }}</dd>
        </div>
        <div>
          <dt>所在地</dt>
          <dd>{{ profile.location }}</dd>
        </div>
      </dl>
      <div class="tag-list">
        <span v-for="skill in profile.skills" :key="skill">{{ skill }}</span>
      </div>
    </div>
  </section>
</template>
