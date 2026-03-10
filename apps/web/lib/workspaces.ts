import type {
  AdminWorkspaceOverview,
  BuyerWorkspaceOverview,
  InquirySummary,
  InquiryThreadRecord,
  VerificationQueueItem,
  AuditLogRecord,
  ContentEntryRecord,
  VendorWorkspaceOverview,
  ViewerContext,
} from '@travendor/contracts';
import { apiFetch } from './api';

export function getWorkspacePathForRole(role: ViewerContext['role']) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'VENDOR') return '/vendor';
  if (role === 'BUYER') return '/buyer';
  return '/dashboard';
}

export function getInquiryPathForRole(role: ViewerContext['role'], inquiryId: string) {
  if (role === 'ADMIN') return `/admin/inquiries/${inquiryId}`;
  if (role === 'VENDOR') return `/vendor/inquiries/${inquiryId}`;
  return `/buyer/inquiries/${inquiryId}`;
}

export async function getBuyerWorkspaceOverview(_viewer: ViewerContext) {
  return apiFetch<BuyerWorkspaceOverview | null>('/api/workspaces/buyer');
}

export async function getVendorWorkspaceOverview(_viewer: ViewerContext) {
  return apiFetch<VendorWorkspaceOverview | null>('/api/workspaces/vendor');
}

export async function getAdminWorkspaceOverview(_viewer: ViewerContext) {
  return apiFetch<AdminWorkspaceOverview | null>('/api/workspaces/admin');
}

export async function listRoleScopedInquiries(_viewer: ViewerContext) {
  const result = await apiFetch<{ items: InquirySummary[] }>('/api/workspaces/inquiries');
  return result.items;
}

export async function getWorkspaceInquiryThread(viewer: ViewerContext, inquiryId: string) {
  return apiFetch<InquiryThreadRecord | null>(`/api/workspaces/inquiries/${inquiryId}?returnTo=${encodeURIComponent(getInquiryPathForRole(viewer.role, inquiryId))}`);
}

export async function findInquiryForVendor(_viewer: ViewerContext, vendorId: string) {
  return apiFetch<{ id: string; status: string; updatedAt: string } | null>(`/api/workspaces/find-inquiry?vendorId=${encodeURIComponent(vendorId)}`);
}

export async function listVerificationQueue(_viewer: ViewerContext) {
  const result = await apiFetch<{ items: VerificationQueueItem[] }>('/api/workspaces/admin/verifications');
  return result.items;
}

export async function listAuditFeed(_viewer: ViewerContext) {
  const result = await apiFetch<{ items: AuditLogRecord[] }>('/api/workspaces/admin/audit');
  return result.items;
}

export async function listContentEntries(_viewer: ViewerContext) {
  const result = await apiFetch<{ items: ContentEntryRecord[] }>('/api/workspaces/admin/content');
  return result.items;
}
