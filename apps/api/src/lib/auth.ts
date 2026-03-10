import { JwtService } from '@nestjs/jwt';
import { MembershipRole, OrganizationKind } from '@prisma/client';
import { WorkOS } from '@workos-inc/node';
import type { AppRole, ViewerContext } from '@travendor/contracts';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from './env';
import { logger } from './logger';
import { prisma } from './prisma';

export type { AppRole, ViewerContext } from '@travendor/contracts';

const workos = env.workosEnabled ? new WorkOS(env.workosApiKey) : null;
const jwt = new JwtService({ secret: env.sessionSecret });
const DEV_SESSION_KIND = 'travendor-dev';

type DevSessionPayload = {
  kind: typeof DEV_SESSION_KIND;
  userId: string;
  organizationId?: string | null;
  role: AppRole;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'organization';
}

function mapRole(value?: string | null, values?: string[] | null): AppRole {
  const haystack = [value, ...(values ?? [])].join(' ').toLowerCase();
  if (haystack.includes('admin')) return 'ADMIN';
  if (haystack.includes('vendor')) return 'VENDOR';
  return 'BUYER';
}

function permissionsForRole(role: AppRole) {
  if (role === 'ADMIN') return ['vendors:write', 'reviews:moderate', 'verifications:decide', 'content:write', 'audit:read'];
  if (role === 'VENDOR') return ['vendor:profile:write', 'inquiries:reply'];
  return ['favorites:write', 'inquiries:create', 'reviews:create'];
}

function getWorkspacePathForRole(role: AppRole | null) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'VENDOR') return '/vendor';
  if (role === 'BUYER') return '/buyer';
  return '/dashboard';
}

function getCookieValue(request: FastifyRequest) {
  return request.cookies?.[env.sessionCookieName] ?? null;
}

function setSessionCookie(reply: FastifyReply, value: string) {
  reply.setCookie(env.sessionCookieName, value, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(reply: FastifyReply) {
  reply.clearCookie(env.sessionCookieName, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
  });
}

async function syncLocalIdentity(input: {
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  workosUserId?: string | null;
  organizationId?: string | null;
  role: AppRole;
}) {
  if (!prisma) {
    return {
      user: {
        id: input.workosUserId ?? input.email,
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
      },
      organization: input.organizationId
        ? { id: input.organizationId, name: `WorkOS ${input.organizationId}`, slug: slugify(input.organizationId) }
        : null,
      role: input.role,
      permissions: permissionsForRole(input.role),
    };
  }

  const user = await prisma.user.upsert({
    where: input.workosUserId ? { workosUserId: input.workosUserId } : { email: input.email },
    update: {
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      ...(input.workosUserId ? { workosUserId: input.workosUserId } : {}),
    },
    create: {
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      ...(input.workosUserId ? { workosUserId: input.workosUserId } : {}),
    },
  });

  let organization = null;
  if (input.organizationId) {
    organization = await prisma.organization.upsert({
      where: { workosOrganizationId: input.organizationId },
      update: {},
      create: {
        workosOrganizationId: input.organizationId,
        kind: input.role === 'VENDOR' ? OrganizationKind.VENDOR : input.role === 'ADMIN' ? OrganizationKind.PLATFORM : OrganizationKind.BUYER,
        name: `WorkOS ${input.organizationId}`,
        slug: slugify(input.organizationId),
      },
    });

    await prisma.membership.upsert({
      where: {
        organizationId_userId: {
          organizationId: organization.id,
          userId: user.id,
        },
      },
      update: { role: input.role as MembershipRole },
      create: {
        organizationId: organization.id,
        userId: user.id,
        role: input.role as MembershipRole,
      },
    });
  }

  return {
    user,
    organization,
    role: input.role,
    permissions: permissionsForRole(input.role),
  };
}

async function buildDevIdentity(role: AppRole, email?: string | null) {
  if (!prisma) return null;
  if (role === 'ADMIN') {
    const user = await prisma.user.findUnique({ where: { email: email ?? env.seedAdminEmail } });
    if (!user) return null;
    const membership = await prisma.membership.findFirst({ where: { userId: user.id, role: MembershipRole.ADMIN }, include: { organization: true } });
    return { user, organization: membership?.organization ?? null, role, permissions: permissionsForRole(role) };
  }
  if (role === 'VENDOR') {
    const vendor = await prisma.vendor.findFirst({ orderBy: { createdAt: 'asc' } });
    if (!vendor) return null;
    const user = await prisma.user.upsert({
      where: { email: email ?? env.seedVendorEmail },
      update: { firstName: 'Vendor', lastName: 'Demo' },
      create: { email: email ?? env.seedVendorEmail, firstName: 'Vendor', lastName: 'Demo' },
    });
    await prisma.membership.upsert({
      where: {
        organizationId_userId: {
          organizationId: vendor.organizationId,
          userId: user.id,
        },
      },
      update: { role: MembershipRole.VENDOR },
      create: { organizationId: vendor.organizationId, userId: user.id, role: MembershipRole.VENDOR },
    });
    const organization = await prisma.organization.findUnique({ where: { id: vendor.organizationId } });
    return { user, organization, role, permissions: permissionsForRole(role) };
  }
  const user = await prisma.user.findUnique({ where: { email: email ?? env.seedBuyerEmail } });
  if (!user) return null;
  const membership = await prisma.membership.findFirst({ where: { userId: user.id, role: MembershipRole.BUYER }, include: { organization: true } });
  return { user, organization: membership?.organization ?? null, role, permissions: permissionsForRole(role) };
}

function buildViewer(identity: Awaited<ReturnType<typeof syncLocalIdentity>> | Awaited<ReturnType<typeof buildDevIdentity>> | null, returnPathname: string): ViewerContext {
  if (!identity) {
    return {
      workosEnabled: env.workosEnabled,
      isAuthenticated: false,
      signInUrl: `/api/auth/login?returnTo=${encodeURIComponent(returnPathname)}`,
      user: null,
      organization: null,
      role: null,
      permissions: [],
      activeWorkspace: null,
    };
  }

  return {
    workosEnabled: env.workosEnabled,
    isAuthenticated: true,
    signInUrl: `/api/auth/login?returnTo=${encodeURIComponent(returnPathname)}`,
    user: {
      id: identity.user.id,
      email: identity.user.email,
      firstName: identity.user.firstName,
      lastName: identity.user.lastName,
    },
    organization: identity.organization
      ? { id: identity.organization.id, name: identity.organization.name, slug: identity.organization.slug }
      : null,
    role: identity.role,
    permissions: identity.permissions,
    activeWorkspace: getWorkspacePathForRole(identity.role),
  };
}

export async function getViewerContext(request: FastifyRequest, returnPathname = '/dashboard'): Promise<ViewerContext> {
  const sessionData = getCookieValue(request);
  if (!sessionData) {
    return buildViewer(null, returnPathname);
  }

  try {
    if (env.workosEnabled && workos) {
      const auth = await workos.userManagement.authenticateWithSessionCookie({
        sessionData,
        cookiePassword: env.workosCookiePassword,
      });

      if (!auth.authenticated) {
        return buildViewer(null, returnPathname);
      }

      const role = mapRole(auth.role, auth.roles);
      const identity = await syncLocalIdentity({
        email: auth.user.email,
        firstName: auth.user.firstName,
        lastName: auth.user.lastName,
        workosUserId: auth.user.id,
        organizationId: auth.organizationId,
        role,
      });

      return buildViewer({ ...identity, permissions: auth.permissions ?? identity.permissions }, returnPathname);
    }

    const decoded = await jwt.verifyAsync<DevSessionPayload>(sessionData, { secret: env.sessionSecret });
    if (decoded.kind !== DEV_SESSION_KIND) {
      return buildViewer(null, returnPathname);
    }

    if (!prisma) {
      return buildViewer(null, returnPathname);
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    const organization = decoded.organizationId ? await prisma.organization.findUnique({ where: { id: decoded.organizationId } }) : null;
    if (!user) {
      return buildViewer(null, returnPathname);
    }

    return buildViewer({ user, organization, role: decoded.role, permissions: permissionsForRole(decoded.role) }, returnPathname);
  } catch (error) {
    logger.warn('session_decode_failed', { message: error instanceof Error ? error.message : 'unknown' });
    return buildViewer(null, returnPathname);
  }
}

export async function requireViewerRole(request: FastifyRequest, roles: AppRole[], returnPathname = '/dashboard') {
  const viewer = await getViewerContext(request, returnPathname);
  if (!viewer.isAuthenticated || !viewer.user || !viewer.role || !roles.includes(viewer.role)) {
    throw new Error('Forbidden');
  }
  return viewer;
}

export async function handleLogin(request: FastifyRequest, reply: FastifyReply, returnTo = '/dashboard') {
  if (env.workosEnabled && workos) {
    const state = Buffer.from(JSON.stringify({ returnTo }), 'utf8').toString('base64url');
    const url = workos.userManagement.getAuthorizationUrl({
      clientId: env.workosClientId,
      redirectUri: env.workosRedirectUri,
      state,
      screenHint: 'sign-in',
    });
    return reply.redirect(url);
  }

  const query = request.query as Record<string, string | undefined>;
  const role = mapRole(query.role, query.role ? [query.role] : []);
  const identity = await buildDevIdentity(role, query.email);
  if (!identity) {
    return reply.redirect(`${env.frontendBaseUrl}/sign-in?error=${encodeURIComponent('Dev session is unavailable')}`);
  }

  const token = await jwt.signAsync(
    {
      kind: DEV_SESSION_KIND,
      userId: identity.user.id,
      organizationId: identity.organization?.id,
      role: identity.role,
    } satisfies DevSessionPayload,
    { secret: env.sessionSecret, expiresIn: '7d' },
  );
  setSessionCookie(reply, token);
  return reply.redirect(`${env.frontendBaseUrl}${returnTo}`);
}

export async function handleCallback(request: FastifyRequest, reply: FastifyReply) {
  if (!env.workosEnabled || !workos) {
    return reply.redirect(`${env.frontendBaseUrl}/sign-in?error=${encodeURIComponent('WorkOS is not configured')}`);
  }

  const query = request.query as Record<string, string | undefined>;
  if (!query.code) {
    return reply.redirect(`${env.frontendBaseUrl}/sign-in?error=${encodeURIComponent('Authorization code is missing')}`);
  }

  const auth = await workos.userManagement.authenticateWithCode({
    clientId: env.workosClientId,
    code: query.code,
    ipAddress: request.ip,
    userAgent: request.headers['user-agent'],
    session: {
      sealSession: true,
      cookiePassword: env.workosCookiePassword,
    },
  });

  if (auth.sealedSession) {
    setSessionCookie(reply, auth.sealedSession);
  }

  let destination = '/dashboard';
  if (query.state) {
    try {
      const parsed = JSON.parse(Buffer.from(query.state, 'base64url').toString('utf8')) as { returnTo?: string };
      destination = parsed.returnTo || destination;
    } catch {
      destination = '/dashboard';
    }
  }

  return reply.redirect(`${env.frontendBaseUrl}${destination}`);
}

export async function performSignOut(request: FastifyRequest, reply: FastifyReply, returnTo = '/sign-in') {
  const sessionData = getCookieValue(request);
  clearSessionCookie(reply);

  if (env.workosEnabled && workos && sessionData) {
    try {
      const logoutUrl = await workos.userManagement.getLogoutUrlFromSessionCookie({
        sessionData,
        cookiePassword: env.workosCookiePassword,
      });
      return reply.redirect(logoutUrl);
    } catch (error) {
      logger.warn('workos_logout_failed', { message: error instanceof Error ? error.message : 'unknown' });
    }
  }

  return reply.redirect(`${env.frontendBaseUrl}${returnTo}`);
}
