import type { PublicCategoryRecord } from '@travendor/contracts';
import { apiFetch } from './api';

export type AdminCategoryRecord = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  vendorCount: number;
};

export type { PublicCategoryRecord } from '@travendor/contracts';

export async function listPublicCategories(): Promise<PublicCategoryRecord[]> {
  const result = await apiFetch<{ items: PublicCategoryRecord[] }>('/api/categories', { revalidate: 300 });
  return result.items;
}

export async function listAdminCategories(): Promise<AdminCategoryRecord[]> {
  const result = await apiFetch<{ items: AdminCategoryRecord[] }>('/api/admin/categories');
  return result.items;
}
