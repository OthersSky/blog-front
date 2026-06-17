import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  adminLogin,
  createArticle,
  createComment,
  deleteCategory,
  getAdminToken,
  getArticle,
  listArticles,
  listCategories,
  listComments,
  resetMockDb,
  updateCommentStatus,
} from './db';
import { buildArticleMarkdown, createMarkdownFileName, renderMarkdown } from '@/services/markdownService';

describe('mock blog repository', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('filters published articles by keyword and category', () => {
    const category = listCategories().find((item) => item.name === '前端开发');

    const result = listArticles({ keyword: '首页', categoryId: category?.id });

    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((article) => article.categoryName === '前端开发')).toBe(true);
  });

  it('keeps draft articles out of public article lists', () => {
    const result = listArticles({ keyword: '后台管理表格' });

    expect(result.items).toHaveLength(0);
  });

  it('creates articles for the admin list and updates category counts', () => {
    const category = listCategories()[0];

    createArticle({
      title: '测试文章',
      summary: '测试摘要',
      content: '测试内容',
      coverImage: 'https://example.com/cover.png',
      categoryId: category.id,
      tags: ['Vue'],
      status: 'published',
    });

    expect(listArticles({ keyword: '测试文章' }).items).toHaveLength(1);
    expect(listCategories().find((item) => item.id === category.id)?.articleCount).toBe(category.articleCount + 1);
  });

  it('creates pending comments and only counts visible comments publicly', () => {
    createComment({ articleId: 1, nickname: '访客', email: 'guest@example.com', content: '请审核' });

    const pending = listComments(1).find((comment) => comment.nickname === '访客');

    expect(pending?.status).toBe('pending');
    updateCommentStatus(pending?.id ?? 0, 'visible');
    expect(listComments(1).find((comment) => comment.nickname === '访客')?.status).toBe('visible');
  });

  it('blocks deleting categories that still have articles', () => {
    const category = listCategories().find((item) => item.articleCount > 0);

    expect(deleteCategory(category?.id ?? 0)).toBe(false);
  });

  it('stores a mock admin session after valid login', () => {
    vi.stubEnv('VITE_MOCK_ADMIN_PASSWORD', 'mock-test-admin-password');

    expect(adminLogin('admin', 'mock-test-admin-password')).toBe('mock-admin-token');
    expect(getAdminToken()).toBe('mock-admin-token');
  });

  it('filters published articles by archive year', () => {
    const result = listArticles({ year: '2026' });

    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((article) => article.publishTime.startsWith('2026'))).toBe(true);
  });

  it('renders basic markdown while escaping raw scripts', () => {
    const html = renderMarkdown('## 标题\n\n- 项目\n\n<script>alert(1)</script>');

    expect(html).toContain('<h2>标题</h2>');
    expect(html).toContain('<li>项目</li>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>');
  });

  it('builds export markdown and sanitizes filenames', () => {
    const article = getArticle(1);

    expect(article).toBeDefined();
    expect(buildArticleMarkdown(article!)).toContain('> 分类：前端开发');
    expect(createMarkdownFileName({ id: 1, title: 'a/b:c*?' })).toBe('abc.md');
  });
});
