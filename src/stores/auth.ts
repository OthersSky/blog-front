import { defineStore } from 'pinia';

import { adminLogin, getAdminToken, logoutAdmin } from '@/services/blogService';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: getAdminToken(),
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token),
  },
  actions: {
    login(username: string, password: string) {
      const token = adminLogin(username, password);
      this.token = token ?? null;
      return Boolean(token);
    },
    logout() {
      logoutAdmin();
      this.token = null;
    },
  },
});
