import { MembershipRole } from "@prisma/client";
import { getSignInUrl, signOut, withAuth } from "@workos-inc/authkit-nextjs";
import { env } from "./env";
import { logger } from "./logger";
import { prisma } from "./prisma";

export type AppRole = MembershipRole;

export type ViewerContext = {
  workosEnabled: boolean;
  isAuthenticated: boolean;
  signInUrl: string | null;
  user: {
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  organization: {
    id: string;
    name: string;
    slug: string;
  } | null;
  role: AppRole | null;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "organization";
}

function mapRole(value?: string | null, values?: string[] | null): MembershipRole {
  const haystack = [value, ...(values ?? [])].join(" ").toLowerCase();
  if (haystack.includes("admin")) {
    return MembershipRole.ADMIN;
  }

  if (haystack.includes("vendor")) {
    return MembershipRole.VENDOR;
  }

  return MembershipRole.BUYER;
}

async function getOptionalSignInUrl(returnPathname: string) {
  if (!env.workosEnabled) {
    return null;
  }

  try {
    return await getSignInUrl({ returnTo: returnPathname });
  } catch (error) {
    logger.warn("workos_signin_url_failed", { message: error instanceof Error ? error.message : "unknown" });
    return null;
  }
}

export async function getViewerContext(returnPathname = "/dashboard"): Promise<ViewerContext> {
  const signInUrl = await getOptionalSignInUrl(returnPathname);

  if (!env.workosEnabled) {
    return {
      workosEnabled: false,
      isAuthenticated: false,
      signInUrl,
      user: null,
      organization: null,
      role: null,
    };
  }

  try {
    const auth = await withAuth();
    if (!auth.user) {
      return {
        workosEnabled: true,
        isAuthenticated: false,
        signInUrl,
        user: null,
        organization: null,
        role: null,
      };
    }

    const fallbackRole = mapRole(auth.role, auth.roles);

    if (!prisma) {
      return {
        workosEnabled: true,
        isAuthenticated: true,
        signInUrl,
        user: {
          id: auth.user.id,
          email: auth.user.email,
          firstName: auth.user.firstName,
          lastName: auth.user.lastName,
        },
        organization: auth.organizationId
          ? {
              id: auth.organizationId,
              name: `WorkOS ${auth.organizationId}`,
              slug: slugify(auth.organizationId),
            }
          : null,
        role: fallbackRole,
      };
    }

    const localUser = await prisma.user.upsert({
      where: {
        workosUserId: auth.user.id,
      },
      update: {
        email: auth.user.email,
        firstName: auth.user.firstName,
        lastName: auth.user.lastName,
      },
      create: {
        workosUserId: auth.user.id,
        email: auth.user.email,
        firstName: auth.user.firstName,
        lastName: auth.user.lastName,
      },
    });

    let organization = null;
    let role: MembershipRole = fallbackRole;

    if (auth.organizationId) {
      organization = await prisma.organization.upsert({
        where: {
          workosOrganizationId: auth.organizationId,
        },
        update: {},
        create: {
          workosOrganizationId: auth.organizationId,
          kind: fallbackRole === MembershipRole.VENDOR ? "VENDOR" : "BUYER",
          name: `WorkOS ${auth.organizationId}`,
          slug: slugify(auth.organizationId),
        },
      });

      const membership = await prisma.membership.upsert({
        where: {
          organizationId_userId: {
            organizationId: organization.id,
            userId: localUser.id,
          },
        },
        update: {
          role: fallbackRole,
        },
        create: {
          organizationId: organization.id,
          userId: localUser.id,
          role: fallbackRole,
        },
      });

      role = membership.role;
    }

    return {
      workosEnabled: true,
      isAuthenticated: true,
      signInUrl,
      user: {
        id: localUser.id,
        email: localUser.email,
        firstName: localUser.firstName,
        lastName: localUser.lastName,
      },
      organization: organization
        ? {
            id: organization.id,
            name: organization.name,
            slug: organization.slug,
          }
        : null,
      role,
    };
  } catch (error) {
    logger.warn("workos_auth_failed", { message: error instanceof Error ? error.message : "unknown" });
    return {
      workosEnabled: true,
      isAuthenticated: false,
      signInUrl,
      user: null,
      organization: null,
      role: null,
    };
  }
}

export async function requireViewerRole(roles: AppRole[], returnPathname = "/dashboard") {
  const viewer = await getViewerContext(returnPathname);
  if (!viewer.isAuthenticated || !viewer.user || !viewer.role || !roles.includes(viewer.role)) {
    throw new Error("Forbidden");
  }

  return viewer;
}

export async function performSignOut() {
  "use server";

  if (!env.workosEnabled) {
    return;
  }

  await signOut();
}

