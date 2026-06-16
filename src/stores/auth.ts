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
    async login(username: string, password: string) {
      const token = await adminLogin(username, password);
      this.token = token ?? null;
      return Boolean(token);
    },
    logout() {
      logoutAdmin();
      this.token = null;
    },
  },
});
