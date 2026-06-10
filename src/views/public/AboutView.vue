<script setup lang="ts">
import { computed } from 'vue';

import { getProfile } from '@/services/blogService';

const profile = computed(() => getProfile());
</script>

<template>
  <section class="about-page">
    <img :src="profile.avatar" :alt="profile.nickname" />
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
