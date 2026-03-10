import type { FavoriteVendorRecord, ViewerContext } from '@travendor/contracts';
import { apiFetch } from './api';

export async function listFavoriteVendorIds(_viewer: ViewerContext) {
  const result = await apiFetch<{ items: FavoriteVendorRecord[] }>('/api/favorites');
  return result.items.map((item) => item.slug);
}

export async function listFavoriteVendors(_viewer: ViewerContext) {
  const result = await apiFetch<{ items: FavoriteVendorRecord[] }>('/api/favorites');
  return result.items;
}
