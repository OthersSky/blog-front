export type ArticleStatus = 'published' | 'draft';
export type CommentStatus = 'pending' | 'visible' | 'hidden';

export interface BlogCategory {
  id: number;
  name: string;
  description: string;
  articleCount: number;
}

export interface BlogTag {
  id: number;
  name: string;
  articleCount: number;
}

export interface Article {
  id: number;
  title: string;
  summary: string;
  content: string;
  coverImage: string;
  categoryId: number;
  categoryName: string;
  tags: string[];
  viewCount: number;
  commentCount: number;
  publishTime: string;
  status: ArticleStatus;
}

export type ArticleListItem = Pick<
  Article,
  | 'id'
  | 'title'
  | 'summary'
  | 'coverImage'
  | 'categoryId'
  | 'categoryName'
  | 'tags'
  | 'viewCount'
  | 'commentCount'
  | 'publishTime'
>;

export interface BlogComment {
  id: number;
  articleId: number;
  nickname: string;
  email: string;
  content: string;
  status: CommentStatus;
  createdAt: string;
}

export interface BlogProfile {
  nickname: string;
  avatar: string;
  bio: string;
  email: string;
  location: string;
  skills: string[];
}

export interface ArticleQuery {
  page?: number;
  pageSize?: number;
  categoryId?: number;
  tag?: string | string[];
  year?: string;
  keyword?: string;
  status?: ArticleStatus | 'all';
  sort?: 'latest' | 'views';
}

export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ArticleInput {
  title: string;
  summary: string;
  content: string;
  coverImage: string;
  categoryId: number;
  tags: string[];
  status: ArticleStatus;
}

export interface CommentInput {
  articleId: number;
  nickname: string;
  email: string;
  content: string;
}

export interface UploadedAsset {
  key: string;
  url: string;
  contentType: string;
  size: number;
}

export interface PublicBootstrap {
  articles: PageResult<ArticleListItem>;
  categories: BlogCategory[];
  tags: BlogTag[];
  profile: BlogProfile;
}
