import { createRouter, createWebHistory } from 'vue-router';

import AdminLayout from '@/layouts/AdminLayout.vue';
import PublicLayout from '@/layouts/PublicLayout.vue';
import { useAuthStore } from '@/stores/auth';
import AdminArticlesView from '@/views/admin/AdminArticlesView.vue';
import AdminCategoriesView from '@/views/admin/AdminCategoriesView.vue';
import AdminCommentsView from '@/views/admin/AdminCommentsView.vue';
import AdminDashboardView from '@/views/admin/AdminDashboardView.vue';
import AdminLoginView from '@/views/admin/AdminLoginView.vue';
import AdminProfileView from '@/views/admin/AdminProfileView.vue';
import AdminTagsView from '@/views/admin/AdminTagsView.vue';
import ArticleDetailView from '@/views/public/ArticleDetailView.vue';
import HomeView from '@/views/public/HomeView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: PublicLayout,
      children: [
        { path: '', name: 'home', component: HomeView },
        { path: 'articles', redirect: '/' },
        { path: 'articles/:id', name: 'article-detail', component: ArticleDetailView },
        { path: 'categories', redirect: (to) => ({ path: '/', query: to.query }) },
        { path: 'tags', redirect: (to) => ({ path: '/', query: to.query }) },
        { path: 'search', redirect: (to) => ({ path: '/', query: to.query }) },
        { path: 'about', redirect: '/' },
      ],
    },
    { path: '/admin/login', name: 'admin-login', component: AdminLoginView },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', name: 'admin-dashboard', component: AdminDashboardView },
        { path: 'articles', name: 'admin-articles', component: AdminArticlesView },
        { path: 'categories', name: 'admin-categories', component: AdminCategoriesView },
        { path: 'tags', name: 'admin-tags', component: AdminTagsView },
        { path: 'comments', name: 'admin-comments', component: AdminCommentsView },
        { path: 'profile', name: 'admin-profile', component: AdminProfileView },
      ],
    },
  ],
});

router.beforeEach((to) => {
  if (!to.meta.requiresAuth) return true;
  const auth = useAuthStore();
  if (auth.isAuthenticated) return true;
  return { name: 'admin-login', query: { redirect: to.fullPath } };
});

export default router;
