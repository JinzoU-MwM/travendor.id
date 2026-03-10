import { apiFetch } from './api';

export type PublicContentFallback = {
  title: string;
  summary?: string;
};

export async function getPublicContentEntry<T extends PublicContentFallback>(key: string, fallback: T): Promise<T> {
  const result = await apiFetch<PublicContentFallback>(`/api/content/${encodeURIComponent(key)}`, { revalidate: 300 });
  return {
    ...fallback,
    title: result.title,
    summary: result.summary ?? fallback.summary,
  };
}
