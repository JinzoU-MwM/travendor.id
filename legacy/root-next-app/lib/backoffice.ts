import { InquiryStatus, MembershipRole, ReviewStatus, VendorStatus, VerificationStatus } from "@prisma/client";
import { prisma } from "./prisma";

export async function getBackofficeOverview() {
  if (!prisma) {
    return {
      setupRequired: true,
      pendingVerifications: [],
      recentInquiries: [],
      recentAuditLogs: [],
      reviewQueue: [],
      totals: {
        publishedVendors: 0,
        draftVendors: 0,
        openInquiries: 0,
        pendingReviews: 0,
      },
    };
  }

  const [pendingVerifications, recentInquiries, recentAuditLogs, reviewQueue, publishedVendors, draftVendors, openInquiries] =
    await Promise.all([
      prisma.verificationCase.findMany({
        where: { status: VerificationStatus.PENDING },
        include: { vendor: true },
        orderBy: { submittedAt: "asc" },
        take: 6,
      }),
      prisma.inquiry.findMany({
        include: {
          vendor: true,
          buyerOrganization: true,
          requester: true,
        },
        orderBy: { updatedAt: "desc" },
        take: 8,
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.review.findMany({
        where: { status: ReviewStatus.PENDING },
        include: { vendor: true },
        orderBy: { createdAt: "asc" },
        take: 6,
      }),
      prisma.vendor.count({ where: { status: VendorStatus.PUBLISHED } }),
      prisma.vendor.count({ where: { status: VendorStatus.DRAFT } }),
      prisma.inquiry.count({ where: { status: { in: [InquiryStatus.NEW, InquiryStatus.ACKNOWLEDGED, InquiryStatus.ACTIVE, InquiryStatus.HANDOFF_REQUESTED] } } }),
    ]);

  return {
    setupRequired: false,
    pendingVerifications,
    recentInquiries,
    recentAuditLogs,
    reviewQueue,
    totals: {
      publishedVendors,
      draftVendors,
      openInquiries,
      pendingReviews: reviewQueue.length,
    },
  };
}

export async function getInquiryThreadForViewer(inquiryId: string, viewer: {
  organizationId?: string | null;
  role?: MembershipRole | null;
}) {
  if (!prisma) {
    return null;
  }

  const inquiry = await prisma.inquiry.findUnique({
    where: { id: inquiryId },
    include: {
      vendor: true,
      buyerOrganization: true,
      requester: true,
      messages: {
        include: { author: true },
        orderBy: { createdAt: "asc" },
      },
      handoffs: { orderBy: { requestedAt: "desc" } },
    },
  });

  if (!inquiry) {
    return null;
  }

  const isBuyerSide = viewer.organizationId === inquiry.buyerOrganizationId;
  const isVendorSide = viewer.organizationId === inquiry.vendor.organizationId;
  const isAdmin = viewer.role === MembershipRole.ADMIN;

  if (!isBuyerSide && !isVendorSide && !isAdmin) {
    return null;
  }

  return inquiry;
}
