import { MembershipRole, Prisma, VendorStatus } from "@prisma/client";
import { revalidateTag } from "next/cache";
import type { ViewerContext } from "./auth";
import { createAuditLog } from "./audit";
import { VENDOR_CACHE_TAG } from "./catalog";
import { demoVendors } from "./demo-vendors";
import { prisma } from "./prisma";
import { favoriteMutationSchema } from "./schemas";

function assertBuyer(viewer: ViewerContext) {
  if (!viewer.user || (viewer.role !== MembershipRole.BUYER && viewer.role !== MembershipRole.ADMIN)) {
    throw new Error("Forbidden");
  }
}

export async function listFavoriteVendorIds(viewer: ViewerContext) {
  if (!viewer.user) {
    return [] as string[];
  }

  if (!prisma) {
    return viewer.role === MembershipRole.BUYER || viewer.role === MembershipRole.ADMIN
      ? demoVendors.slice(0, 2).map((vendor) => vendor.slug)
      : [];
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: viewer.user.id },
    select: { vendorId: true, vendor: { select: { slug: true } } },
    orderBy: { createdAt: "desc" },
  });

  return favorites.map((favorite) => favorite.vendor.slug);
}

export async function listFavoriteVendors(viewer: ViewerContext) {
  if (!viewer.user) {
    return [];
  }

  if (!prisma) {
    return demoVendors.slice(0, 2).map((vendor) => ({
      id: vendor.slug,
      slug: vendor.slug,
      name: vendor.name,
      categoryName: vendor.categoryName,
      city: vendor.city,
      province: vendor.province,
      rating: vendor.rating,
      reviewCount: vendor.reviewCount,
      startingPrice: vendor.startingPrice,
      summary: vendor.summary,
      verified: vendor.verified,
    }));
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: viewer.user.id },
    include: {
      vendor: {
        include: {
          profile: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return favorites.map((favorite) => ({
    id: favorite.vendor.id,
    slug: favorite.vendor.slug,
    name: favorite.vendor.name,
    categoryName: favorite.vendor.categoryName,
    city: favorite.vendor.city,
    province: favorite.vendor.province,
    rating: favorite.vendor.rating,
    reviewCount: favorite.vendor.reviewCount,
    startingPrice: favorite.vendor.startingPrice,
    summary: favorite.vendor.profile?.summary ?? "Ringkasan vendor belum tersedia.",
    verified: favorite.vendor.verified,
  }));
}

export async function mutateFavorite(viewer: ViewerContext, payload: unknown) {
  assertBuyer(viewer);
  const input = favoriteMutationSchema.parse(payload);

  if (!prisma) {
    return {
      vendorId: input.vendorId,
      intent: input.intent,
      persisted: false,
    };
  }

  const vendor = await prisma.vendor.findFirst({
    where: {
      id: input.vendorId,
      status: VendorStatus.PUBLISHED,
    },
    select: { id: true },
  });

  if (!vendor) {
    throw new Error("Vendor not found");
  }

  if (input.intent === "remove") {
    await prisma.favorite.deleteMany({
      where: {
        userId: viewer.user!.id,
        vendorId: vendor.id,
      },
    });
  } else {
    await prisma.favorite.upsert({
      where: {
        userId_vendorId: {
          userId: viewer.user!.id,
          vendorId: vendor.id,
        },
      },
      update: {},
      create: {
        userId: viewer.user!.id,
        organizationId: viewer.organization?.id,
        vendorId: vendor.id,
      },
    });
  }

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "favorite",
    targetId: vendor.id,
    action: input.intent === "remove" ? "favorite.removed" : "favorite.saved",
    metadata: { vendorId: vendor.id } as Prisma.InputJsonValue,
  });

  revalidateTag(VENDOR_CACHE_TAG);

  return {
    vendorId: vendor.id,
    intent: input.intent,
    persisted: true,
  };
}

