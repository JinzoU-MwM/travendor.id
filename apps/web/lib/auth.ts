import type { AppRole, ViewerContext } from '@travendor/contracts';
import { apiFetch } from './api';

export type { AppRole, ViewerContext } from '@travendor/contracts';

export async function getViewerContext(returnPathname = '/dashboard'): Promise<ViewerContext> {
  return apiFetch<ViewerContext>(`/api/auth/session?returnTo=${encodeURIComponent(returnPathname)}`);
}

export async function requireViewerRole(roles: AppRole[], returnPathname = '/dashboard') {
  const viewer = await getViewerContext(returnPathname);
  if (!viewer.isAuthenticated || !viewer.user || !viewer.role || !roles.includes(viewer.role)) {
    throw new Error('Forbidden');
  }
  return viewer;
}

export async function performSignOut() {
  'use server';
  await fetch('/api/auth/logout', { method: 'POST' });
}
