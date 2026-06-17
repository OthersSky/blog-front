import * as mock from '@/mock/db';
import type {
  Article,
  ArticleInput,
  ArticleListItem,
  ArticleQuery,
  BlogCategory,
  BlogComment,
  BlogProfile,
  BlogTag,
  CommentInput,
  CommentStatus,
  PageResult,
  PublicBootstrap,
  UploadedAsset,
} from '@/types/blog';

const TOKEN_KEY = 'personal-blog-admin-token';
const DEFAULT_API_BASE_URL = 'http://localhost:8081/api';
const PUBLIC_GET_CACHE_TTL_MS = 30_000;

interface CacheEntry {
  expiresAt: number;
  value: unknown;
}

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

interface ApiErrorEnvelope {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, unknown>;
  };
}

class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const publicGetCache = new Map<string, CacheEntry>();
const publicGetRequests = new Map<string, Promise<unknown>>();

function apiBaseUrl(): string {
  return (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, '');
}

function shouldUseMock(): boolean {
  return import.meta.env.VITE_USE_MOCK === 'true';
}

function queryString(query: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

function articleQueryString(query: ArticleQuery = {}): string {
  const tag = Array.isArray(query.tag) ? query.tag.join(',') : query.tag;
  return queryString({
    page: query.page,
    pageSize: query.pageSize,
    categoryId: query.categoryId,
    tag,
    year: query.year,
    keyword: query.keyword,
    sort: query.sort,
    status: query.status,
  });
}

function publicGetCacheKey(path: string): string {
  return `${apiBaseUrl()}${path}`;
}

function clearPublicGetCache(): void {
  publicGetCache.clear();
  publicGetRequests.clear();
}

async function request<T>(method: string, path: string, body?: unknown, auth = false): Promise<T> {
  if (method === 'GET' && !auth && !shouldUseMock()) {
    const cacheKey = publicGetCacheKey(path);
    const cached = publicGetCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.value as T;

    const pending = publicGetRequests.get(cacheKey);
    if (pending) return pending as Promise<T>;

    const requestPromise = sendJsonRequest<T>(method, path, body, auth)
      .then((value) => {
        publicGetCache.set(cacheKey, {
          expiresAt: Date.now() + PUBLIC_GET_CACHE_TTL_MS,
          value,
        });
        return value;
      })
      .finally(() => {
        publicGetRequests.delete(cacheKey);
      });

    publicGetRequests.set(cacheKey, requestPromise);
    return requestPromise;
  }

  return sendJsonRequest<T>(method, path, body, auth);
}

async function sendJsonRequest<T>(method: string, path: string, body?: unknown, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    throw new ApiRequestError(-1, error instanceof Error ? error.message : 'API request failed');
  }

  const responseText = await response.text();
  const payload = (responseText ? JSON.parse(responseText) : {}) as ApiEnvelope<T> & ApiErrorEnvelope;
  if (response.ok) return payload.data;

  throw new ApiRequestError(response.status, payload.error?.message ?? `API request failed with ${response.status}`);
}

async function requestForm<T>(path: string, body: FormData, auth = true): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      method: 'POST',
      headers,
      body,
    });
  } catch (error) {
    throw new ApiRequestError(-1, error instanceof Error ? error.message : 'API request failed');
  }

  const responseText = await response.text();
  const payload = (responseText ? JSON.parse(responseText) : {}) as ApiEnvelope<T> & ApiErrorEnvelope;
  if (response.ok) return payload.data;

  throw new ApiRequestError(response.status, payload.error?.message ?? `API request failed with ${response.status}`);
}

async function withMock<T>(apiCall: () => Promise<T>, mockCall: () => T): Promise<T> {
  if (shouldUseMock()) return mockCall();
  return apiCall();
}

export function resetMockDb(): void {
  clearPublicGetCache();
  mock.resetMockDb();
}

export function listArticles(query: ArticleQuery = {}): Promise<PageResult<ArticleListItem>> {
  return withMock(
    () => request<PageResult<ArticleListItem>>('GET', `/articles${articleQueryString(query)}`),
    () => mock.listArticles(query),
  );
}

export async function getPublicBootstrap(): Promise<PublicBootstrap> {
  if (shouldUseMock()) {
    return {
      articles: mock.listArticles({ pageSize: 1000 }),
      categories: mock.listCategories(),
      tags: mock.listTags(),
      profile: mock.getProfile(),
    };
  }

  return request<PublicBootstrap>('GET', '/bootstrap');
}

export function getArticle(id: number): Promise<Article | undefined> {
  return withMock(
    () => request<Article>('GET', `/articles/${id}`),
    () => mock.getArticle(id),
  );
}

export function listCategories(): Promise<BlogCategory[]> {
  return withMock(
    () => request<BlogCategory[]>('GET', '/categories'),
    () => mock.listCategories(),
  );
}

export function listTags(): Promise<BlogTag[]> {
  return withMock(
    () => request<BlogTag[]>('GET', '/tags'),
    () => mock.listTags(),
  );
}

export function listComments(articleId?: number): Promise<BlogComment[]> {
  return withMock(
    () => {
      if (articleId) return request<BlogComment[]>('GET', `/articles/${articleId}/comments`);
      return request<BlogComment[]>('GET', '/admin/comments', undefined, true);
    },
    () => mock.listComments(articleId),
  );
}

export function createComment(input: CommentInput): Promise<BlogComment> {
  clearPublicGetCache();
  return withMock(
    () => request<BlogComment>('POST', `/articles/${input.articleId}/comments`, input),
    () => mock.createComment(input),
  );
}

export async function adminLogin(username: string, password: string): Promise<string | undefined> {
  if (shouldUseMock()) return mock.adminLogin(username, password);

  try {
    const response = await request<{ token: string }>('POST', '/admin/login', { username, password });
    localStorage.setItem(TOKEN_KEY, response.token);
    return response.token;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) return undefined;
    throw error;
  }
}

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function logoutAdmin(): void {
  localStorage.removeItem(TOKEN_KEY);
  clearPublicGetCache();
}

export function listAdminArticles(query: ArticleQuery = {}): Promise<PageResult<Article>> {
  return withMock(
    () => request<PageResult<Article>>('GET', `/admin/articles${articleQueryString(query)}`, undefined, true),
    () => mock.listAdminArticles(query),
  );
}

export function createArticle(input: ArticleInput): Promise<Article> {
  clearPublicGetCache();
  return withMock(
    () => request<Article>('POST', '/admin/articles', input, true),
    () => mock.createArticle(input),
  );
}

export function updateArticle(id: number, input: ArticleInput): Promise<Article | undefined> {
  clearPublicGetCache();
  return withMock(
    () => request<Article>('PATCH', `/admin/articles/${id}`, input, true),
    () => mock.updateArticle(id, input),
  );
}

export function deleteArticle(id: number): Promise<void> {
  clearPublicGetCache();
  return withMock(
    () => request<void>('DELETE', `/admin/articles/${id}`, undefined, true),
    () => mock.deleteArticle(id),
  );
}

export function uploadAsset(file: File, prefix = 'uploads'): Promise<UploadedAsset> {
  if (shouldUseMock()) {
    return Promise.resolve({
      key: `${prefix}/${file.name}`,
      url: URL.createObjectURL(file),
      contentType: file.type || 'application/octet-stream',
      size: file.size,
    });
  }

  const body = new FormData();
  body.set('file', file);
  body.set('prefix', prefix);
  return requestForm<UploadedAsset>('/admin/assets', body, true);
}

export function createCategory(name: string, description: string): Promise<BlogCategory> {
  clearPublicGetCache();
  return withMock(
    () => request<BlogCategory>('POST', '/admin/categories', { name, description }, true),
    () => mock.createCategory(name, description),
  );
}

export function updateCategory(id: number, name: string, description: string): Promise<BlogCategory | undefined> {
  clearPublicGetCache();
  return withMock(
    () => request<BlogCategory>('PATCH', `/admin/categories/${id}`, { name, description }, true),
    () => mock.updateCategory(id, name, description),
  );
}

export async function deleteCategory(id: number): Promise<boolean> {
  clearPublicGetCache();
  if (shouldUseMock()) return mock.deleteCategory(id);

  try {
    await request<void>('DELETE', `/admin/categories/${id}`, undefined, true);
    return true;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 409) return false;
    throw error;
  }
}

export function createTag(name: string): Promise<BlogTag> {
  clearPublicGetCache();
  return withMock(
    () => request<BlogTag>('POST', '/admin/tags', { name }, true),
    () => mock.createTag(name),
  );
}

export function updateTag(id: number, name: string): Promise<BlogTag | undefined> {
  clearPublicGetCache();
  return withMock(
    () => request<BlogTag>('PATCH', `/admin/tags/${id}`, { name }, true),
    () => mock.updateTag(id, name),
  );
}

export function deleteTag(id: number): Promise<void> {
  clearPublicGetCache();
  return withMock(
    () => request<void>('DELETE', `/admin/tags/${id}`, undefined, true),
    () => mock.deleteTag(id),
  );
}

export function updateCommentStatus(id: number, status: CommentStatus): Promise<BlogComment | undefined> {
  clearPublicGetCache();
  return withMock(
    () => request<BlogComment>('PATCH', `/admin/comments/${id}/status`, { status }, true),
    () => mock.updateCommentStatus(id, status),
  );
}

export function deleteComment(id: number): Promise<void> {
  clearPublicGetCache();
  return withMock(
    () => request<void>('DELETE', `/admin/comments/${id}`, undefined, true),
    () => mock.deleteComment(id),
  );
}

export function getProfile(): Promise<BlogProfile> {
  return withMock(
    () => request<BlogProfile>('GET', '/profile'),
    () => mock.getProfile(),
  );
}

export function updateProfile(profile: BlogProfile): Promise<BlogProfile> {
  clearPublicGetCache();
  return withMock(
    () => request<BlogProfile>('PATCH', '/admin/profile', profile, true),
    () => mock.updateProfile(profile),
  );
}
