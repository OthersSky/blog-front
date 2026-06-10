<script setup lang="ts">
import { FileText, FolderOpen, Home, LogOut, MessageSquare, Tags, User } from 'lucide-vue-next';
import { useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const auth = useAuthStore();

const navItems = [
  { name: 'admin-dashboard', label: '后台首页', icon: Home },
  { name: 'admin-articles', label: '文章管理', icon: FileText },
  { name: 'admin-categories', label: '分类管理', icon: FolderOpen },
  { name: 'admin-tags', label: '标签管理', icon: Tags },
  { name: 'admin-comments', label: '评论管理', icon: MessageSquare },
  { name: 'admin-profile', label: '个人信息', icon: User },
];

function logout() {
  auth.logout();
  router.push({ name: 'admin-login' });
}
</script>

<template>
  <div class="admin-shell">
    <header class="admin-topbar">
      <strong>个人博客后台管理系统</strong>
      <button class="button ghost" type="button" @click="logout">
        <LogOut :size="18" aria-hidden="true" />
        退出登录
      </button>
    </header>
    <div class="admin-body">
      <aside class="admin-sidebar" aria-label="后台导航">
        <RouterLink v-for="item in navItems" :key="item.name" :to="{ name: item.name }">
          <component :is="item.icon" :size="18" aria-hidden="true" />
          {{ item.label }}
        </RouterLink>
      </aside>
      <main class="admin-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>
