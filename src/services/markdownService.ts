import MarkdownIt from 'markdown-it';

import type { Article } from '@/types/blog';

const markdown = new MarkdownIt({
  breaks: true,
  html: false,
  linkify: true,
});

export function renderMarkdown(content: string): string {
  return markdown.render(content);
}

export function importMarkdownFile(file: File): Promise<string> {
  if (!file.name.toLowerCase().endsWith('.md')) {
    return Promise.reject(new Error('仅支持上传 .md 文件'));
  }

  return file.text().then((content) => {
    if (!content.trim()) throw new Error('Markdown 文件内容为空');
    return content;
  });
}

export function buildArticleMarkdown(article: Article): string {
  return [
    `# ${article.title}`,
    '',
    `> 分类：${article.categoryName}`,
    `> 标签：${article.tags.join(', ') || '无'}`,
    `> 发布时间：${article.publishTime}`,
    '',
    article.summary,
    '',
    '---',
    '',
    article.content ?? '',
  ].join('\n');
}

export function createMarkdownFileName(article: Pick<Article, 'id' | 'title'>): string {
  const cleaned = article.title
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 80);
  return `${cleaned || `article-${article.id}`}.md`;
}

export function exportArticleToMarkdown(article: Article): void {
  const blob = new Blob([buildArticleMarkdown(article)], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = createMarkdownFileName(article);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
