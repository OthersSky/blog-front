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
} from '@/types/blog';

interface BlogDb {
  articles: Article[];
  categories: BlogCategory[];
  tags: BlogTag[];
  comments: BlogComment[];
  profile: BlogProfile;
}

const STORAGE_KEY = 'personal-blog-mvp-db';
const TOKEN_KEY = 'personal-blog-admin-token';
const LOCAL_AVATAR = '/images/avatar.svg';
const LOCAL_COVERS = ['/images/cover-frontend.svg', '/images/cover-backend.svg', '/images/cover-database.svg', '/images/cover-admin.svg'];
const REMOTE_IMAGE_MIGRATIONS = new Map([
  ['https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80', LOCAL_AVATAR],
  ['https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80', LOCAL_COVERS[0]],
  ['https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80', LOCAL_COVERS[1]],
  ['https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=80', LOCAL_COVERS[2]],
  ['https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80', LOCAL_COVERS[3]],
]);

const defaultProfile: BlogProfile = {
  nickname: '林舟',
  avatar: LOCAL_AVATAR,
  bio: '记录前端开发、后端实践和个人项目复盘的个人博客。',
  email: 'linzhou@example.com',
  location: '杭州',
  skills: ['Vue', 'TypeScript', 'Spring Boot', 'MySQL'],
};

const seedCategories: BlogCategory[] = [
  { id: 1, name: '前端开发', description: 'Vue、TypeScript、工程化和用户界面实践。', articleCount: 0 },
  { id: 2, name: '后端开发', description: 'Spring Boot、接口设计和服务端经验。', articleCount: 0 },
  { id: 3, name: '项目总结', description: '课程设计、作品集和项目复盘。', articleCount: 0 },
  { id: 4, name: '生活随笔', description: '学习之外的观察和记录。', articleCount: 0 },
];

const seedTags: BlogTag[] = [
  { id: 1, name: 'Vue', articleCount: 0 },
  { id: 2, name: 'TypeScript', articleCount: 0 },
  { id: 3, name: 'Spring Boot', articleCount: 0 },
  { id: 4, name: 'MySQL', articleCount: 0 },
  { id: 5, name: '课程设计', articleCount: 0 },
  { id: 6, name: '阅读体验', articleCount: 0 },
];

const seedArticles: Article[] = [
  {
    id: 1,
    title: 'Vue 个人博客首页如何组织内容层级',
    summary: '从导航、最新文章、推荐文章和个人信息几个区域，梳理一个阅读型首页的布局方式。',
    content:
      '## 首页内容层级\n\n博客首页不需要堆满装饰。更重要的是让访问者快速看到站点定位、最新内容和可继续探索的入口。\n\n- 导航保持精简\n- 文章流突出标题和摘要\n- 分类、标签和归档用于筛选\n\n> 移动端保持单列阅读体验。',
    coverImage: LOCAL_COVERS[0],
    categoryId: 1,
    categoryName: '前端开发',
    tags: ['Vue', '阅读体验'],
    viewCount: 1320,
    commentCount: 2,
    publishTime: '2026-06-01 10:30:00',
    status: 'published',
  },
  {
    id: 2,
    title: 'Spring Boot REST 接口命名笔记',
    summary: '围绕文章、分类、标签和评论资源，整理 RESTful API 的命名与状态变更方式。',
    content:
      '## REST 命名原则\n\n接口命名应优先表达资源，而不是页面。\n\n1. 文章列表、分类筛选、标签筛选和搜索结果复用同一个列表接口。\n2. 使用 query 参数描述过滤条件。\n3. 后台状态变更使用资源子路径保持语义明确。\n\n```ts\nGET /api/articles?categoryId=1&tagId=2\n```',
    coverImage: LOCAL_COVERS[1],
    categoryId: 2,
    categoryName: '后端开发',
    tags: ['Spring Boot', 'TypeScript'],
    viewCount: 860,
    commentCount: 1,
    publishTime: '2026-05-26 14:20:00',
    status: 'published',
  },
  {
    id: 3,
    title: '个人博客数据库表关系设计复盘',
    summary: '用用户、文章、分类、标签和评论几个核心实体支撑个人博客 MVP。',
    content:
      '## 核心实体\n\n个人博客的数据模型可以保持克制：文章属于一个分类，可以关联多个标签；评论属于文章；管理员资料用于后台登录和关于我展示。\n\n---\n\n先让核心关系清楚，再考虑点赞、收藏和统计。',
    coverImage: LOCAL_COVERS[2],
    categoryId: 3,
    categoryName: '项目总结',
    tags: ['MySQL', '课程设计'],
    viewCount: 640,
    commentCount: 0,
    publishTime: '2026-05-18 09:15:00',
    status: 'published',
  },
  {
    id: 4,
    title: '后台管理表格的几个实用细节',
    summary: '管理端页面应优先保证扫描、筛选和常用操作，而不是做成营销式页面。',
    content:
      '## 表格管理细节\n\n后台表格需要清晰的状态、操作按钮和筛选入口。\n\n- 删除、审核、发布状态等动作要给出明确反馈。\n- 移动端不必强行压缩所有列。\n- 可以允许横向滚动或改成卡片列表。',
    coverImage: LOCAL_COVERS[3],
    categoryId: 1,
    categoryName: '前端开发',
    tags: ['Vue', 'TypeScript'],
    viewCount: 520,
    commentCount: 0,
    publishTime: '2026-05-11 16:45:00',
    status: 'draft',
  },
];

const seedComments: BlogComment[] = [
  {
    id: 1,
    articleId: 1,
    nickname: '用户A',
    email: 'reader-a@example.com',
    content: '这篇文章的首页结构说明很清楚。',
    status: 'visible',
    createdAt: '2026-06-02 09:10:00',
  },
  {
    id: 2,
    articleId: 1,
    nickname: '用户B',
    email: 'reader-b@example.com',
    content: '分类和标签入口确实很适合放在侧栏。',
    status: 'pending',
    createdAt: '2026-06-03 19:36:00',
  },
  {
    id: 3,
    articleId: 2,
    nickname: '后端学习者',
    email: 'api@example.com',
    content: '统一文章列表接口这一点很实用。',
    status: 'visible',
    createdAt: '2026-05-27 12:05:00',
  },
];

function recalcCounts(db: BlogDb): BlogDb {
  const published = db.articles.filter((article) => article.status === 'published');
  const categories = db.categories.map((category) => ({
    ...category,
    articleCount: published.filter((article) => article.categoryId === category.id).length,
  }));
  const tags = db.tags.map((tag) => ({
    ...tag,
    articleCount: published.filter((article) => article.tags.includes(tag.name)).length,
  }));
  const commentsByArticle = db.comments.filter((comment) => comment.status === 'visible');
  const articles = db.articles.map((article) => ({
    ...article,
    categoryName: categories.find((category) => category.id === article.categoryId)?.name ?? article.categoryName,
    commentCount: commentsByArticle.filter((comment) => comment.articleId === article.id).length,
  }));

  return { ...db, articles, categories, tags };
}

function createSeedDb(): BlogDb {
  return recalcCounts({
    articles: seedArticles,
    categories: seedCategories,
    tags: seedTags,
    comments: seedComments,
    profile: defaultProfile,
  });
}

function readDb(): BlogDb {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    const seeded = createSeedDb();
    writeDb(seeded);
    return seeded;
  }
  return normalizeLocalImages(recalcCounts(JSON.parse(stored) as BlogDb));
}

function writeDb(db: BlogDb): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recalcCounts(db)));
}

function normalizeLocalImages(db: BlogDb): BlogDb {
  const normalized = {
    ...db,
    profile: {
      ...db.profile,
      avatar: REMOTE_IMAGE_MIGRATIONS.get(db.profile.avatar) ?? db.profile.avatar,
    },
    articles: db.articles.map((article, index) => ({
      ...article,
      coverImage: (REMOTE_IMAGE_MIGRATIONS.get(article.coverImage) ?? article.coverImage) || LOCAL_COVERS[index % LOCAL_COVERS.length],
    })),
  };
  writeDb(normalized);
  return normalized;
}

function toListItem(article: Article): ArticleListItem {
  const { id, title, summary, coverImage, categoryId, categoryName, tags, viewCount, commentCount, publishTime } = article;
  return { id, title, summary, coverImage, categoryId, categoryName, tags, viewCount, commentCount, publishTime };
}

function nextId(items: Array<{ id: number }>): number {
  return items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1;
}

function paginate<T>(items: T[], page = 1, pageSize = 10): PageResult<T> {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize };
}

export function resetMockDb(): void {
  writeDb(createSeedDb());
  localStorage.removeItem(TOKEN_KEY);
}

export function listArticles(query: ArticleQuery = {}): PageResult<ArticleListItem> {
  const db = readDb();
  const keyword = query.keyword?.trim().toLowerCase();
  const status = query.status ?? 'published';
  let items = db.articles.filter((article) => (status === 'all' ? true : article.status === status));

  if (query.categoryId) {
    items = items.filter((article) => article.categoryId === query.categoryId);
  }
  if (query.tag) {
    const queryTags = Array.isArray(query.tag) ? query.tag : [query.tag];
    const normalizedTags = queryTags.map((tag) => tag.trim()).filter(Boolean);
    items = items.filter((article) => normalizedTags.every((tag) => article.tags.includes(tag)));
  }
  if (query.year) {
    items = items.filter((article) => article.publishTime.startsWith(query.year as string));
  }
  if (keyword) {
    items = items.filter((article) =>
      [article.title, article.summary, article.content, article.categoryName, article.tags.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }

  items = [...items].sort((a, b) => {
    if (query.sort === 'views') return b.viewCount - a.viewCount;
    return new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime();
  });

  return paginate(items.map(toListItem), query.page, query.pageSize);
}

export function getArticle(id: number): Article | undefined {
  const db = readDb();
  return db.articles.find((article) => article.id === id);
}

export function listCategories(): BlogCategory[] {
  return readDb().categories;
}

export function listTags(): BlogTag[] {
  return readDb().tags;
}

export function listComments(articleId?: number): BlogComment[] {
  const comments = readDb().comments;
  return comments.filter((comment) => (articleId ? comment.articleId === articleId : true));
}

export function createComment(input: CommentInput): BlogComment {
  const db = readDb();
  const comment: BlogComment = {
    id: nextId(db.comments),
    articleId: input.articleId,
    nickname: input.nickname.trim(),
    email: input.email.trim(),
    content: input.content.trim(),
    status: 'pending',
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
  };
  writeDb({ ...db, comments: [comment, ...db.comments] });
  return comment;
}

export function adminLogin(username: string, password: string): string | undefined {
  const mockAdminUsername = import.meta.env.VITE_MOCK_ADMIN_USERNAME || 'admin';
  const mockAdminPassword = import.meta.env.VITE_MOCK_ADMIN_PASSWORD;
  if (mockAdminPassword && username === mockAdminUsername && password === mockAdminPassword) {
    const token = 'mock-admin-token';
    localStorage.setItem(TOKEN_KEY, token);
    return token;
  }
  return undefined;
}

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function logoutAdmin(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function listAdminArticles(query: ArticleQuery = {}): PageResult<Article> {
  const db = readDb();
  const list = listArticles({ ...query, status: query.status ?? 'all' });
  const articles = list.items
    .map((item) => db.articles.find((article) => article.id === item.id))
    .filter((article): article is Article => Boolean(article));
  return { ...list, items: articles };
}

export function createArticle(input: ArticleInput): Article {
  const db = readDb();
  const category = db.categories.find((item) => item.id === input.categoryId);
  const article: Article = {
    id: nextId(db.articles),
    title: input.title.trim(),
    summary: input.summary.trim(),
    content: input.content.trim(),
    coverImage: input.coverImage.trim(),
    categoryId: input.categoryId,
    categoryName: category?.name ?? '未分类',
    tags: input.tags,
    viewCount: 0,
    commentCount: 0,
    publishTime: new Date().toLocaleString('zh-CN', { hour12: false }),
    status: input.status,
  };
  writeDb({ ...db, articles: [article, ...db.articles] });
  return article;
}

export function updateArticle(id: number, input: ArticleInput): Article | undefined {
  const db = readDb();
  const category = db.categories.find((item) => item.id === input.categoryId);
  let updated: Article | undefined;
  const articles = db.articles.map((article) => {
    if (article.id !== id) return article;
    updated = {
      ...article,
      ...input,
      title: input.title.trim(),
      summary: input.summary.trim(),
      content: input.content.trim(),
      coverImage: input.coverImage.trim(),
      categoryName: category?.name ?? article.categoryName,
    };
    return updated;
  });
  writeDb({ ...db, articles });
  return updated;
}

export function deleteArticle(id: number): void {
  const db = readDb();
  writeDb({
    ...db,
    articles: db.articles.filter((article) => article.id !== id),
    comments: db.comments.filter((comment) => comment.articleId !== id),
  });
}

export function createCategory(name: string, description: string): BlogCategory {
  const db = readDb();
  const category = { id: nextId(db.categories), name: name.trim(), description: description.trim(), articleCount: 0 };
  writeDb({ ...db, categories: [...db.categories, category] });
  return category;
}

export function updateCategory(id: number, name: string, description: string): BlogCategory | undefined {
  const db = readDb();
  let updated: BlogCategory | undefined;
  const categories = db.categories.map((category) => {
    if (category.id !== id) return category;
    updated = { ...category, name: name.trim(), description: description.trim() };
    return updated;
  });
  writeDb({ ...db, categories });
  return updated;
}

export function deleteCategory(id: number): boolean {
  const db = readDb();
  if (db.articles.some((article) => article.categoryId === id)) return false;
  writeDb({ ...db, categories: db.categories.filter((category) => category.id !== id) });
  return true;
}

export function createTag(name: string): BlogTag {
  const db = readDb();
  const tag = { id: nextId(db.tags), name: name.trim(), articleCount: 0 };
  writeDb({ ...db, tags: [...db.tags, tag] });
  return tag;
}

export function updateTag(id: number, name: string): BlogTag | undefined {
  const db = readDb();
  const oldTag = db.tags.find((tag) => tag.id === id);
  let updated: BlogTag | undefined;
  const tags = db.tags.map((tag) => {
    if (tag.id !== id) return tag;
    updated = { ...tag, name: name.trim() };
    return updated;
  });
  const articles = db.articles.map((article) => ({
    ...article,
    tags: article.tags.map((tagName) => (tagName === oldTag?.name ? name.trim() : tagName)),
  }));
  writeDb({ ...db, tags, articles });
  return updated;
}

export function deleteTag(id: number): void {
  const db = readDb();
  const target = db.tags.find((tag) => tag.id === id);
  writeDb({
    ...db,
    tags: db.tags.filter((tag) => tag.id !== id),
    articles: db.articles.map((article) => ({
      ...article,
      tags: target ? article.tags.filter((tagName) => tagName !== target.name) : article.tags,
    })),
  });
}

export function updateCommentStatus(id: number, status: CommentStatus): BlogComment | undefined {
  const db = readDb();
  let updated: BlogComment | undefined;
  const comments = db.comments.map((comment) => {
    if (comment.id !== id) return comment;
    updated = { ...comment, status };
    return updated;
  });
  writeDb({ ...db, comments });
  return updated;
}

export function deleteComment(id: number): void {
  const db = readDb();
  writeDb({ ...db, comments: db.comments.filter((comment) => comment.id !== id) });
}

export function getProfile(): BlogProfile {
  return readDb().profile;
}

export function updateProfile(profile: BlogProfile): BlogProfile {
  const db = readDb();
  writeDb({ ...db, profile });
  return profile;
}
