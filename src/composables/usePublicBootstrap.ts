import { ref } from 'vue';

import { getPublicBootstrap } from '@/services/blogService';
import type { PublicBootstrap } from '@/types/blog';

const bootstrap = ref<PublicBootstrap | null>(null);
let pendingBootstrap: Promise<PublicBootstrap> | null = null;

export function usePublicBootstrap() {
  async function loadPublicBootstrap(): Promise<PublicBootstrap> {
    if (bootstrap.value) return bootstrap.value;
    pendingBootstrap ??= getPublicBootstrap()
      .then((data) => {
        bootstrap.value = data;
        return data;
      })
      .finally(() => {
        pendingBootstrap = null;
      });
    return pendingBootstrap;
  }

  function clearPublicBootstrap(): void {
    bootstrap.value = null;
    pendingBootstrap = null;
  }

  return {
    bootstrap,
    loadPublicBootstrap,
    clearPublicBootstrap,
  };
}
