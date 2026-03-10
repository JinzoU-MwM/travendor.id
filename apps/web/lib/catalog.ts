import type { PublicVendorDetail, PublicVendorListItem, VendorSearchInput, VendorSearchResult } from '@travendor/contracts';
import { apiFetch } from './api';

export const VENDOR_CACHE_TAG = 'vendors';
export type { PublicVendorDetail, PublicVendorListItem, VendorSearchInput, VendorSearchResult } from '@travendor/contracts';

export async function listPublishedVendors(input: VendorSearchInput = {}): Promise<VendorSearchResult> {
  const params = new URLSearchParams();
  Object.entries(input).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  return apiFetch<VendorSearchResult>(`/api/vendors${params.toString() ? `?${params.toString()}` : ''}`, { revalidate: 300 });
}

export async function getPublishedVendorBySlug(slug: string) {
  const result = await apiFetch<{ vendor: PublicVendorDetail | null; related: PublicVendorListItem[] }>(`/api/vendors/${slug}`, { revalidate: 300 });
  return result.vendor;
}

export async function getRelatedPublishedVendors(slug: string, _categorySlug: string) {
  const result = await apiFetch<{ vendor: PublicVendorDetail | null; related: PublicVendorListItem[] }>(`/api/vendors/${slug}`, { revalidate: 300 });
  return result.related;
}

export async function getFeaturedVendors(limit = 3) {
  const result = await apiFetch<{ items: PublicVendorListItem[] }>(`/api/featured-vendors?limit=${limit}`, { revalidate: 300 });
  return result.items;
}

export async function getPublicVendorIds() {
  const result = await apiFetch<{ items: Array<{ slug: string }> }>('/api/vendor-ids', { revalidate: 300 });
  return result.items;
}

export function buildWhatsAppLink(vendorName: string, destination: string) {
  const message = encodeURIComponent(
    `Halo ${vendorName}, saya melanjutkan diskusi dari Travendor dan ingin membahas kebutuhan operasional perjalanan kami.`,
  );
  return `https://wa.me/${destination}?text=${message}`;
}
