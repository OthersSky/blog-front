import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

interface FakeResponse {
  status?: number;
  body?: unknown;
  error?: Error;
}

interface FetchRequest {
  url: string;
  init: RequestInit;
}

const requests: FetchRequest[] = [];
const responses: FakeResponse[] = [];

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as Response;
}

async function fakeFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  requests.push({ url: String(input), init });
  const response = responses.shift() ?? { body: { data: null, message: 'ok' } };
  if (response.error) throw response.error;
  return jsonResponse(response.status ?? 200, response.body ?? { data: null, message: 'ok' });
}

async function loadService(useMock = false) {
  vi.resetModules();
  vi.stubEnv('VITE_API_BASE_URL', 'http://api.test/api');
  vi.stubEnv('VITE_USE_MOCK', useMock ? 'true' : 'false');
  vi.stubGlobal('fetch', vi.fn(fakeFetch));
  return import('./blogService');
}

describe('blog API service', () => {
  beforeEach(() => {
    localStorage.clear();
    requests.length = 0;
    responses.length = 0;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('unwraps article list responses and preserves multi-tag query parameters', async () => {
    responses.push({
      body: {
        data: { items: [], total: 0, page: 1, pageSize: 10 },
        message: 'ok',
      },
    });
    const { listArticles } = await loadService();

    const result = await listArticles({ tag: ['Vue', 'TypeScript'], page: 1, pageSize: 10 });

    expect(result.total).toBe(0);
    expect(requests[0].init.method).toBe('GET');
    expect(requests[0].url).toBe('http://api.test/api/articles?page=1&pageSize=10&tag=Vue%2CTypeScript');
  });

  it('stores admin login tokens and sends bearer tokens on admin requests', async () => {
    responses.push(
      { body: { data: { token: 'jwt-token', user: { username: 'admin', nickname: 'blogger' } }, message: 'ok' } },
      { body: { data: { items: [], total: 0, page: 1, pageSize: 100 }, message: 'ok' } },
    );
    const { adminLogin, listAdminArticles } = await loadService();

    await expect(adminLogin('admin', 'test-admin-password')).resolves.toBe('jwt-token');
    await listAdminArticles({ pageSize: 100 });

    expect(localStorage.getItem('personal-blog-admin-token')).toBe('jwt-token');
    expect((requests[1].init.headers as Record<string, string>).Authorization).toBe('Bearer jwt-token');
  });

  it('returns undefined when login receives 401', async () => {
    responses.push({
      status: 401,
      body: { error: { code: 'UNAUTHORIZED', message: '用户名或密码错误', details: {} } },
    });
    const { adminLogin } = await loadService();

    await expect(adminLogin('admin', 'wrong')).resolves.toBeUndefined();
  });

  it('returns false when the API rejects category deletion because it is in use', async () => {
    responses.push({
      status: 409,
      body: { error: { code: 'CONFLICT', message: '分类下仍有文章，不能删除', details: {} } },
    });
    const { deleteCategory } = await loadService();

    await expect(deleteCategory(1)).resolves.toBe(false);
  });

  it('does not fall back to the mock repository when the API is unavailable', async () => {
    responses.push({ error: new Error('connection refused') });
    const { listCategories } = await loadService();

    await expect(listCategories()).rejects.toThrow('connection refused');
  });

  it('reuses cached public GET responses during navigation', async () => {
    responses.push({
      body: {
        data: [{ id: 1, name: 'Frontend', description: '', articleCount: 2 }],
        message: 'ok',
      },
    });
    const { listCategories } = await loadService();

    const first = await listCategories();
    const second = await listCategories();

    expect(first).toEqual(second);
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe('http://api.test/api/categories');
  });

  it('deduplicates simultaneous public GET requests', async () => {
    responses.push({
      body: {
        data: [{ id: 1, name: 'Vue', articleCount: 2 }],
        message: 'ok',
      },
    });
    const { listTags } = await loadService();

    const [first, second] = await Promise.all([listTags(), listTags()]);

    expect(first).toEqual(second);
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe('http://api.test/api/tags');
  });

  it('loads public bootstrap data from the aggregate endpoint', async () => {
    responses.push({
      body: {
        data: {
          articles: { items: [], total: 0, page: 1, pageSize: 1000 },
          categories: [],
          tags: [],
          profile: { nickname: 'blogger', avatar: '', bio: '', email: '', location: '', skills: [] },
        },
        message: 'ok',
      },
    });
    const { getPublicBootstrap } = await loadService();

    const result = await getPublicBootstrap();

    expect(result.profile.nickname).toBe('blogger');
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe('http://api.test/api/bootstrap');
  });

  it('builds public bootstrap data from the mock repository in mock mode', async () => {
    const { getPublicBootstrap } = await loadService(true);

    const result = await getPublicBootstrap();

    expect(result.articles.items.length).toBeGreaterThan(0);
    expect(result.categories.length).toBeGreaterThan(0);
    expect(result.tags.length).toBeGreaterThan(0);
    expect(result.profile.nickname).toBeTruthy();
    expect(requests).toHaveLength(0);
  });

  it('uses the mock repository when mock mode is enabled', async () => {
    const { listCategories } = await loadService(true);

    await expect(listCategories()).resolves.not.toHaveLength(0);
    expect(requests).toHaveLength(0);
  });

  it('uploads admin assets as multipart form data', async () => {
    responses.push({
      body: {
        data: {
          key: 'covers/cover.png',
          url: 'https://api.test/api/assets/covers/cover.png',
          contentType: 'image/png',
          size: 5,
        },
        message: 'ok',
      },
    });
    const { uploadAsset } = await loadService();
    localStorage.setItem('personal-blog-admin-token', 'jwt-token');

    const result = await uploadAsset(new File(['image'], 'cover.png', { type: 'image/png' }), 'covers');

    expect(result.url).toBe('https://api.test/api/assets/covers/cover.png');
    expect(requests[0].url).toBe('http://api.test/api/admin/assets');
    expect(requests[0].init.method).toBe('POST');
    expect(requests[0].init.body).toBeInstanceOf(FormData);
    expect((requests[0].init.headers as Record<string, string>).Authorization).toBe('Bearer jwt-token');
    expect((requests[0].init.headers as Record<string, string>)['Content-Type']).toBeUndefined();
  });
});
