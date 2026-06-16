import { ref } from 'vue';
import type { Ref } from 'vue';

export function errorMessage(error: unknown, fallback = '数据加载失败，请稍后重试。'): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function useAsyncState<T>(loader: () => Promise<T>, initialData: T) {
  const data = ref(initialData) as Ref<T>;
  const loading = ref(false);
  const error = ref('');

  async function execute(): Promise<T | undefined> {
    loading.value = true;
    error.value = '';
    try {
      data.value = await loader();
      return data.value;
    } catch (caught) {
      error.value = errorMessage(caught);
      return undefined;
    } finally {
      loading.value = false;
    }
  }

  return {
    data,
    loading,
    error,
    execute,
    retry: execute,
  };
}
