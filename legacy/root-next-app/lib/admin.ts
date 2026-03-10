import { Prisma, ReviewStatus, VendorStatus, VerificationStatus } from "@prisma/client";
import { revalidateTag } from "next/cache";
import { createAuditLog } from "./audit";
import { type ViewerContext } from "./auth";
import { VENDOR_CACHE_TAG } from "./catalog";
import { prisma } from "./prisma";
import { publishReviewAggregateForModeration } from "./reviews";
import { reviewModerationSchema, vendorAdminSchema } from "./schemas";

function assertAdmin(viewer: ViewerContext) {
  if (!prisma || !viewer.user || viewer.role !== "ADMIN") {
    throw new Error("Forbidden");
  }
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "vendor-org";
}

export async function moderateReview(viewer: ViewerContext, reviewId: string, payload: unknown) {
  assertAdmin(viewer);
  const input = reviewModerationSchema.parse(payload ?? {});

  const review = await prisma!.review.update({
    where: { id: reviewId },
    data: {
      status: input.status === "PUBLISHED" ? ReviewStatus.PUBLISHED : ReviewStatus.HIDDEN,
      moderatedAt: new Date(),
      moderatedById: viewer.user!.id,
    },
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "review",
    targetId: reviewId,
    action: "review.moderated",
    metadata: {
      status: review.status,
      note: input.note ?? null,
    } as Prisma.InputJsonValue,
  });

  await publishReviewAggregateForModeration(review.vendorId);
  revalidateTag(VENDOR_CACHE_TAG);
  return review;
}

export async function createVendorRecord(viewer: ViewerContext, payload: unknown) {
  assertAdmin(viewer);
  const input = vendorAdminSchema.parse(payload);

  const organization = await prisma!.organization.create({
    data: {
      slug: slugify(input.organizationName ?? `vendor-${input.slug}`),
      name: input.organizationName ?? input.name,
      kind: "VENDOR",
    },
  });

  const vendor = await prisma!.vendor.create({
    data: {
      organizationId: organization.id,
      slug: input.slug,
      name: input.name,
      categorySlug: input.categorySlug,
      categoryName: input.categoryName,
      city: input.city,
      province: input.province,
      whatsappNumber: input.whatsappNumber,
      premium: input.premium,
      verified: Boolean(input.verified),
      status: input.publish ? VendorStatus.PUBLISHED : VendorStatus.DRAFT,
      publishedAt: input.publish ? new Date() : null,
      startingPrice: input.startingPrice,
      responseTime: input.responseTime,
      capacity: input.capacity,
      profile: {
        create: {
          summary: input.summary,
          description: input.description,
          highlights: input.highlights,
          services: input.services,
          gallery: input.gallery,
        },
      },
      verificationCases: {
        create: {
          status: input.verified ? VerificationStatus.APPROVED : VerificationStatus.PENDING,
          decidedAt: input.verified ? new Date() : null,
          decidedById: input.verified ? viewer.user!.id : null,
          notes: input.verified ? "Disetujui saat onboarding admin" : "Menunggu verifikasi admin",
        },
      },
    },
    include: {
      profile: true,
    },
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "vendor",
    targetId: vendor.id,
    action: "vendor.created",
    metadata: {
      slug: vendor.slug,
      publish: input.publish ?? false,
    } as Prisma.InputJsonValue,
  });

  revalidateTag(VENDOR_CACHE_TAG);
  return vendor;
}

export async function updateVendorRecord(viewer: ViewerContext, vendorId: string, payload: unknown) {
  assertAdmin(viewer);
  const input = vendorAdminSchema.parse(payload);

  const vendor = await prisma!.vendor.update({
    where: { id: vendorId },
    data: {
      slug: input.slug,
      name: input.name,
      categorySlug: input.categorySlug,
      categoryName: input.categoryName,
      city: input.city,
      province: input.province,
      whatsappNumber: input.whatsappNumber,
      premium: input.premium,
      verified: Boolean(input.verified),
      status: input.publish ? VendorStatus.PUBLISHED : VendorStatus.DRAFT,
      publishedAt: input.publish ? new Date() : null,
      startingPrice: input.startingPrice,
      responseTime: input.responseTime,
      capacity: input.capacity,
      profile: {
        upsert: {
          update: {
            summary: input.summary,
            description: input.description,
            highlights: input.highlights,
            services: input.services,
            gallery: input.gallery,
          },
          create: {
            summary: input.summary,
            description: input.description,
            highlights: input.highlights,
            services: input.services,
            gallery: input.gallery,
          },
        },
      },
    },
    include: {
      profile: true,
    },
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "vendor",
    targetId: vendor.id,
    action: "vendor.updated",
    metadata: {
      slug: vendor.slug,
      publish: input.publish ?? false,
    } as Prisma.InputJsonValue,
  });

  revalidateTag(VENDOR_CACHE_TAG);
  return vendor;
}

