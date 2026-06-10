<script setup lang="ts">
import { LogIn } from 'lucide-vue-next';
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const form = reactive({ username: 'admin', password: 'admin123' });
const error = ref('');

function submit() {
  error.value = '';
  if (!form.username.trim()) {
    error.value = '请输入用户名';
    return;
  }
  if (!form.password.trim()) {
    error.value = '请输入密码';
    return;
  }
  if (!auth.login(form.username, form.password)) {
    error.value = '用户名或密码错误';
    return;
  }
  router.push(String(route.query.redirect ?? '/admin'));
}
</script>

<template>
  <main class="login-page">
    <form class="login-card" @submit.prevent="submit">
      <LogIn :size="36" aria-hidden="true" />
      <h1>个人博客后台登录</h1>
      <label>
        用户名
        <input v-model="form.username" type="text" autocomplete="username" />
      </label>
      <label>
        密码
        <input v-model="form.password" type="password" autocomplete="current-password" />
      </label>
      <p v-if="error" class="error-text">{{ error }}</p>
      <button class="button primary" type="submit">登录后台</button>
      <RouterLink :to="{ name: 'home' }">返回前台</RouterLink>
    </form>
  </main>
</template>
