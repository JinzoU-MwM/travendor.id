import { cookies } from 'next/headers';
import { env } from './env';

export type ApiRequestOptions = RequestInit & {
  revalidate?: number;
};

function buildUrl(path: string) {
  return new URL(path, env.apiBaseUrl).toString();
}

async function buildHeaders(init?: HeadersInit) {
  const headers = new Headers(init);
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  if (cookieHeader) {
    headers.set('cookie', cookieHeader);
  }
  if (!headers.has('accept')) {
    headers.set('accept', 'application/json');
  }
  return headers;
}

export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers = await buildHeaders(options.headers);
  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
    cache: options.revalidate ? 'force-cache' : 'no-store',
    next: options.revalidate ? { revalidate: options.revalidate } : undefined,
  });

  if (!response.ok) {
    let message = `API request failed (${response.status})`;
    try {
      const payload = (await response.json()) as { message?: string; error?: string };
      message = payload.message ?? payload.error ?? message;
    } catch {
      // noop
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}
