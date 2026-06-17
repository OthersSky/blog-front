import { createRouter, createWebHistory } from 'vue-router';

import { useAuthStore } from '@/stores/auth';

const PublicLayout = () => import('@/layouts/PublicLayout.vue');
const AdminLayout = () => import('@/layouts/AdminLayout.vue');
const HomeView = () => import('@/views/public/HomeView.vue');
const ArticleDetailView = () => import('@/views/public/ArticleDetailView.vue');
const AdminLoginView = () => import('@/views/admin/AdminLoginView.vue');
const AdminDashboardView = () => import('@/views/admin/AdminDashboardView.vue');
const AdminArticlesView = () => import('@/views/admin/AdminArticlesView.vue');
const AdminCategoriesView = () => import('@/views/admin/AdminCategoriesView.vue');
const AdminTagsView = () => import('@/views/admin/AdminTagsView.vue');
const AdminCommentsView = () => import('@/views/admin/AdminCommentsView.vue');
const AdminProfileView = () => import('@/views/admin/AdminProfileView.vue');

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
