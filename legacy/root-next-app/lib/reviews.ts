import { MembershipRole, Prisma, ReviewStatus } from "@prisma/client";
import { revalidateTag } from "next/cache";
import type { ViewerContext } from "./auth";
import { createAuditLog } from "./audit";
import { VENDOR_CACHE_TAG } from "./catalog";
import { prisma } from "./prisma";
import { buyerReviewSchema } from "./schemas";

function displayName(viewer: ViewerContext) {
  const parts = [viewer.user?.firstName, viewer.user?.lastName].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : viewer.user?.email ?? "Buyer Travendor";
}

async function refreshVendorReviewAggregate(vendorId: string) {
  if (!prisma) {
    return;
  }

  const aggregate = await prisma.review.aggregate({
    where: {
      vendorId,
      status: ReviewStatus.PUBLISHED,
    },
    _count: { _all: true },
    _avg: { rating: true },
  });

  await prisma.vendor.update({
    where: { id: vendorId },
    data: {
      reviewCount: aggregate._count._all,
      rating: aggregate._avg.rating ?? 0,
    },
  });
}

export async function listBuyerReviews(viewer: ViewerContext) {
  if (!viewer.user || !viewer.organization) {
    return {
      history: [],
      opportunities: [],
    };
  }

  if (!prisma) {
    return {
      history: [],
      opportunities: [],
    };
  }

  const [history, inquiries] = await Promise.all([
    prisma.review.findMany({
      where: {
        OR: [{ authorUserId: viewer.user.id }, { buyerOrganizationId: viewer.organization.id }],
      },
      include: {
        vendor: true,
        inquiry: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.inquiry.findMany({
      where: {
        buyerOrganizationId: viewer.organization.id,
      },
      include: {
        vendor: true,
        reviews: {
          where: {
            OR: [{ authorUserId: viewer.user.id }, { buyerOrganizationId: viewer.organization.id }],
          },
          select: { id: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return {
    history: history.map((review) => ({
      id: review.id,
      vendorId: review.vendorId,
      vendorName: review.vendor.name,
      inquiryId: review.inquiryId,
      inquirySubject: review.inquiry?.subject ?? null,
      rating: review.rating,
      comment: review.comment,
      status: review.status,
      createdAt: review.createdAt,
    })),
    opportunities: inquiries
      .filter((inquiry) => inquiry.reviews.length === 0)
      .map((inquiry) => ({
        inquiryId: inquiry.id,
        vendorId: inquiry.vendor.id,
        vendorName: inquiry.vendor.name,
        subject: inquiry.subject,
        lastActivityAt: inquiry.updatedAt,
      })),
  };
}

export async function createBuyerReview(viewer: ViewerContext, payload: unknown) {
  if (!prisma) {
    throw new Error("Database is not configured");
  }
  if (!viewer.user || !viewer.organization || (viewer.role !== MembershipRole.BUYER && viewer.role !== MembershipRole.ADMIN)) {
    throw new Error("Authentication required");
  }

  const input = buyerReviewSchema.parse(payload);
  const inquiry = input.inquiryId
    ? await prisma.inquiry.findUnique({
        where: { id: input.inquiryId },
        include: { vendor: true },
      })
    : await prisma.inquiry.findFirst({
        where: {
          buyerOrganizationId: viewer.organization.id,
          vendorId: input.vendorId,
        },
        include: { vendor: true },
        orderBy: { updatedAt: "desc" },
      });

  if (!inquiry || inquiry.buyerOrganizationId !== viewer.organization.id || inquiry.vendorId !== input.vendorId) {
    throw new Error("Review eligibility not found");
  }

  const existing = await prisma.review.findFirst({
    where: {
      vendorId: input.vendorId,
      OR: [{ inquiryId: inquiry.id }, { authorUserId: viewer.user.id }],
    },
    select: { id: true },
  });

  if (existing) {
    throw new Error("Review already submitted");
  }

  const review = await prisma.review.create({
    data: {
      vendorId: input.vendorId,
      inquiryId: inquiry.id,
      buyerOrganizationId: viewer.organization.id,
      authorUserId: viewer.user.id,
      authorName: displayName(viewer),
      authorCompany: viewer.organization.name,
      rating: input.rating,
      comment: input.comment,
      status: ReviewStatus.PENDING,
    },
    include: {
      vendor: true,
    },
  });

  await createAuditLog({
    actorId: viewer.user.id,
    organizationId: viewer.organization.id,
    targetType: "review",
    targetId: review.id,
    action: "review.submitted",
    metadata: { vendorId: review.vendorId, inquiryId: inquiry.id } as Prisma.InputJsonValue,
  });

  await refreshVendorReviewAggregate(review.vendorId);
  revalidateTag(VENDOR_CACHE_TAG);

  return review;
}

export async function publishReviewAggregateForModeration(vendorId: string) {
  await refreshVendorReviewAggregate(vendorId);
}

