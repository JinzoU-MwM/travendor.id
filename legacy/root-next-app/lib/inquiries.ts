import { HandoffChannel, HandoffStatus, InquiryStatus, MembershipRole, Prisma, VendorStatus, VerificationStatus } from "@prisma/client";
import { revalidateTag } from "next/cache";
import { createAuditLog } from "./audit";
import { type ViewerContext } from "./auth";
import { buildWhatsAppLink, getPublishedVendorBySlug, getVendorHandoffDestination, VENDOR_CACHE_TAG } from "./catalog";
import { publishJob, JOB_NAMES } from "./jobs";
import { prisma } from "./prisma";
import { handoffSchema, inquiryCreateSchema, inquiryMessageSchema, verificationDecisionSchema } from "./schemas";
import { assertInquiryRateLimit } from "./rate-limit";
import { withSpan } from "./telemetry";

export async function createInquiry(viewer: ViewerContext, payload: unknown) {
  return withSpan("inquiry.create", { viewerAuthenticated: viewer.isAuthenticated }, async () => {
    if (!prisma) {
      throw new Error("Database is not configured");
    }
    if (!viewer.user || !viewer.organization || !viewer.role) {
      throw new Error("Authentication required");
    }
    if (viewer.role !== MembershipRole.BUYER && viewer.role !== MembershipRole.ADMIN) {
      throw new Error("Only buyers and admins can create inquiries");
    }

    const input = inquiryCreateSchema.parse(payload);
    await assertInquiryRateLimit(viewer.user!.id);

    const vendor = input.vendorId
      ? await prisma.vendor.findUnique({ where: { id: input.vendorId }, include: { profile: true } })
      : await prisma.vendor.findFirst({ where: { slug: input.vendorSlug, status: VendorStatus.PUBLISHED }, include: { profile: true } });

    if (!vendor || vendor.status !== VendorStatus.PUBLISHED) {
      throw new Error("Vendor not found");
    }

    const inquiry = await prisma.$transaction(async (tx) => {
      const created = await tx.inquiry.create({
        data: {
          buyerOrganizationId: viewer.organization!.id,
          vendorId: vendor.id,
          requesterId: viewer.user!.id,
          subject: input.subject,
          requirements: input.requirements,
          messages: {
            create: {
              authorId: viewer.user!.id,
              authorRole: viewer.role!,
              body: input.requirements,
            },
          },
        },
        include: {
          vendor: true,
          messages: { orderBy: { createdAt: "asc" } },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: viewer.user!.id,
          organizationId: viewer.organization!.id,
          targetType: "inquiry",
          targetId: created.id,
          action: "inquiry.created",
          metadata: {
            vendorId: vendor.id,
          } as Prisma.InputJsonValue,
        },
      });

      return created;
    });

    await publishJob(JOB_NAMES.inquiryNotification, {
      inquiryId: inquiry.id,
      vendorId: vendor.id,
      buyerOrganizationId: viewer.organization.id,
    });

    return inquiry;
  });
}

async function assertInquiryAccess(viewer: ViewerContext, inquiryId: string) {
  if (!prisma || !viewer.user || !viewer.role) {
    throw new Error("Authentication required");
  }

  const inquiry = await prisma.inquiry.findUnique({
    where: { id: inquiryId },
    include: {
      vendor: true,
      buyerOrganization: true,
      messages: { orderBy: { createdAt: "asc" } },
      handoffs: { orderBy: { requestedAt: "desc" } },
    },
  });

  if (!inquiry) {
    throw new Error("Inquiry not found");
  }

  const buyerMatch = viewer.organization?.id === inquiry.buyerOrganizationId;
  const vendorMatch = viewer.organization?.id === inquiry.vendor.organizationId;
  const adminMatch = viewer.role === MembershipRole.ADMIN;

  if (!buyerMatch && !vendorMatch && !adminMatch) {
    throw new Error("Forbidden");
  }

  return inquiry;
}

export async function appendInquiryMessage(viewer: ViewerContext, inquiryId: string, payload: unknown) {
  return withSpan("inquiry.appendMessage", { inquiryId }, async () => {
    if (!prisma || !viewer.user || !viewer.role) {
      throw new Error("Authentication required");
    }

    const input = inquiryMessageSchema.parse(payload);
    const inquiry = await assertInquiryAccess(viewer, inquiryId);

    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.inquiryMessage.create({
        data: {
          inquiryId: inquiry.id,
          authorId: viewer.user!.id,
          authorRole: viewer.role!,
          body: input.body,
        },
      });

      await tx.inquiry.update({
        where: { id: inquiry.id },
        data: {
          status: inquiry.status === InquiryStatus.NEW ? InquiryStatus.ACTIVE : inquiry.status,
          lastMessageAt: created.createdAt,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: viewer.user!.id,
          organizationId: viewer.organization?.id,
          targetType: "inquiry",
          targetId: inquiry.id,
          action: "inquiry.message_created",
          metadata: {
            authorRole: viewer.role,
          } as Prisma.InputJsonValue,
        },
      });

      return created;
    });

    await publishJob(JOB_NAMES.inquiryNotification, {
      inquiryId: inquiry.id,
      authorId: viewer.user!.id,
      authorRole: viewer.role,
    });

    return message;
  });
}

export async function requestWhatsAppHandoff(viewer: ViewerContext, inquiryId: string, payload: unknown) {
  return withSpan("inquiry.requestWhatsAppHandoff", { inquiryId }, async () => {
    if (!prisma || !viewer.user || !viewer.role) {
      throw new Error("Authentication required");
    }

    const input = handoffSchema.parse(payload ?? {});
    const inquiry = await assertInquiryAccess(viewer, inquiryId);
    const destination = input.destination ?? (await getVendorHandoffDestination(inquiry.vendorId));

    if (!destination) {
      throw new Error("Vendor WhatsApp destination is unavailable");
    }

    const handoff = await prisma.$transaction(async (tx) => {
      const created = await tx.contactHandoff.create({
        data: {
          inquiryId: inquiry.id,
          requestedById: viewer.user!.id,
          channel: HandoffChannel.WHATSAPP,
          destination,
          status: HandoffStatus.SENT,
          deliveredAt: new Date(),
        },
      });

      await tx.inquiry.update({
        where: { id: inquiry.id },
        data: {
          status: InquiryStatus.HANDED_OFF,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: viewer.user!.id,
          organizationId: viewer.organization?.id,
          targetType: "inquiry",
          targetId: inquiry.id,
          action: "inquiry.whatsapp_handoff_requested",
          metadata: {
            destination,
          } as Prisma.InputJsonValue,
        },
      });

      return created;
    });

    await publishJob(JOB_NAMES.whatsappHandoff, {
      inquiryId: inquiry.id,
      handoffId: handoff.id,
      destination,
    });

    const vendorDetail = await getPublishedVendorBySlug(inquiry.vendor.slug);
    return {
      handoff,
      url: vendorDetail ? buildWhatsAppLink(vendorDetail.name, destination) : buildWhatsAppLink(inquiry.vendor.name, destination),
    };
  });
}

export async function approveVerification(viewer: ViewerContext, verificationId: string, payload: unknown) {
  if (!prisma || !viewer.user || viewer.role !== MembershipRole.ADMIN) {
    throw new Error("Forbidden");
  }

  const input = verificationDecisionSchema.parse(payload ?? {});
  const updated = await prisma.$transaction(async (tx) => {
    const verification = await tx.verificationCase.update({
      where: { id: verificationId },
      data: {
        status: VerificationStatus.APPROVED,
        notes: input.notes,
        decidedAt: new Date(),
        decidedById: viewer.user!.id,
        rejectionReason: null,
      },
      include: {
        vendor: true,
      },
    });

    await tx.vendor.update({
      where: { id: verification.vendorId },
      data: {
        verified: true,
        status: VendorStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });

    return verification;
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "verification",
    targetId: verificationId,
    action: "verification.approved",
    metadata: {
      vendorId: updated.vendorId,
    } as Prisma.InputJsonValue,
  });

  revalidateTag(VENDOR_CACHE_TAG);
  return updated;
}

export async function rejectVerification(viewer: ViewerContext, verificationId: string, payload: unknown) {
  if (!prisma || !viewer.user || viewer.role !== MembershipRole.ADMIN) {
    throw new Error("Forbidden");
  }

  const input = verificationDecisionSchema.parse(payload ?? {});
  const updated = await prisma.$transaction(async (tx) => {
    const verification = await tx.verificationCase.update({
      where: { id: verificationId },
      data: {
        status: VerificationStatus.REJECTED,
        notes: input.notes,
        rejectionReason: input.rejectionReason ?? "Belum memenuhi syarat publish.",
        decidedAt: new Date(),
        decidedById: viewer.user!.id,
      },
      include: {
        vendor: true,
      },
    });

    await tx.vendor.update({
      where: { id: verification.vendorId },
      data: {
        verified: false,
        status: VendorStatus.DRAFT,
      },
    });

    return verification;
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "verification",
    targetId: verificationId,
    action: "verification.rejected",
    metadata: {
      vendorId: updated.vendorId,
      rejectionReason: updated.rejectionReason,
    } as Prisma.InputJsonValue,
  });

  revalidateTag(VENDOR_CACHE_TAG);
  return updated;
}
