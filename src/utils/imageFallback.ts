export const articleImageFallback = '/images/cover-frontend.svg';
export const avatarImageFallback = '/images/avatar.svg';

export function articleImageSrc(src: string | undefined): string {
  return src?.trim() || articleImageFallback;
}

export function avatarImageSrc(src: string | undefined): string {
  return src?.trim() || avatarImageFallback;
}

export function useArticleImageFallback(event: Event): void {
  applyFallback(event, articleImageFallback);
}

export function useAvatarImageFallback(event: Event): void {
  applyFallback(event, avatarImageFallback);
}

function applyFallback(event: Event, fallback: string): void {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || image.src === fallback) return;
  image.src = fallback;
}
