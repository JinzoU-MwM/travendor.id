import { MembershipRole, Prisma, VerificationStatus } from "@prisma/client";
import type { ViewerContext } from "./auth";
import { getBackofficeOverview, getInquiryThreadForViewer } from "./backoffice";
import { listAdminContentEntries } from "./content";
import { demoVendors } from "./demo-vendors";
import { listFavoriteVendors } from "./favorites";
import { prisma } from "./prisma";
import { listBuyerReviews } from "./reviews";
import { vendorWorkspaceSchema } from "./schemas";

export function getWorkspacePathForRole(role: MembershipRole | null) {
  if (role === MembershipRole.ADMIN) {
    return "/admin";
  }

  if (role === MembershipRole.VENDOR) {
    return "/vendor";
  }

  if (role === MembershipRole.BUYER) {
    return "/buyer";
  }

  return "/dashboard";
}

export function getInquiryPathForRole(role: MembershipRole | null, inquiryId: string) {
  if (role === MembershipRole.ADMIN) {
    return `/admin/inquiries/${inquiryId}`;
  }

  if (role === MembershipRole.VENDOR) {
    return `/vendor/inquiries/${inquiryId}`;
  }

  return `/buyer/inquiries/${inquiryId}`;
}

function parseList(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseGallery(value: string) {
  return parseList(value).map((item, index) => {
    const [label, tone] = item.split("|").map((part) => part.trim());
    return {
      label: label || `Galeri ${index + 1}`,
      tone: tone || "sunset",
    };
  });
}

async function getVendorByOrganizationId(organizationId?: string | null) {
  if (!organizationId) {
    return null;
  }

  if (!prisma) {
    return demoVendors[0]
      ? {
          id: demoVendors[0].slug,
          slug: demoVendors[0].slug,
          name: demoVendors[0].name,
          categorySlug: demoVendors[0].categorySlug,
          categoryName: demoVendors[0].categoryName,
          city: demoVendors[0].city,
          province: demoVendors[0].province,
          whatsappNumber: demoVendors[0].whatsappNumber,
          verified: demoVendors[0].verified,
          premium: demoVendors[0].premium,
          rating: demoVendors[0].rating,
          reviewCount: demoVendors[0].reviewCount,
          responseTime: demoVendors[0].responseTime,
          startingPrice: demoVendors[0].startingPrice,
          capacity: demoVendors[0].capacity,
          status: demoVendors[0].verified ? "PUBLISHED" : "DRAFT",
          publishedAt: null,
          profile: {
            summary: demoVendors[0].summary,
            description: demoVendors[0].description,
            highlights: demoVendors[0].highlights,
            services: demoVendors[0].services,
            gallery: demoVendors[0].gallery,
          },
          verificationCases: [],
        }
      : null;
  }

  return prisma.vendor.findFirst({
    where: { organizationId },
    include: {
      profile: true,
      verificationCases: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
}

export async function getBuyerStats(viewer: ViewerContext) {
  if (!viewer.user || !viewer.organization) {
    return null;
  }

  if (!prisma) {
    return {
      activeInquiries: 1,
      newMessages: 0,
      pendingQuotes: 1,
      closedDeals: 0,
    };
  }

  const [activeInquiries, closedInquiries] = await Promise.all([
    prisma.inquiry.count({
      where: {
        buyerOrganizationId: viewer.organization.id,
        status: { in: ['NEW', 'ACKNOWLEDGED', 'ACTIVE'] },
      },
    }),
    prisma.inquiry.count({
      where: {
        buyerOrganizationId: viewer.organization.id,
        status: 'CLOSED',
      },
    }),
  ]);

  // For pending quotes and new messages, we need to calculate these
  // This is a simplified version - in a full implementation you'd have:
  // 1. Quote table with pending status
  // 2. Message read status tracking
  const pendingQuotes = 0; // Would count quotes with status = 'PENDING'
  const newMessages = 0; // Would count unread messages
  const closedDeals = closedInquiries; // Using closed inquiries as proxy for deals

  return {
    activeInquiries,
    newMessages,
    pendingQuotes,
    closedDeals,
  };
}

export async function getBuyerWorkspaceOverview(viewer: ViewerContext) {
  if (!viewer.user || !viewer.organization) {
    return null;
  }

  const [favorites, reviews] = await Promise.all([listFavoriteVendors(viewer), listBuyerReviews(viewer)]);

  if (!prisma) {
    return {
      metrics: {
        activeInquiries: 1,
        favorites: favorites.length,
        pendingReviews: reviews.opportunities.length,
        responseCoverage: "92%",
      },
      recentInquiries: [
        {
          id: "demo-thread",
          subject: `Permintaan penawaran untuk ${demoVendors[0]?.name ?? "vendor unggulan"}`,
          vendorName: demoVendors[0]?.name ?? "Vendor unggulan",
          status: "ACTIVE",
          updatedAt: new Date(),
        },
      ],
      favorites,
      reviewOpportunities: reviews.opportunities,
    };
  }

  const recentInquiries = await prisma.inquiry.findMany({
    where: { buyerOrganizationId: viewer.organization.id },
    include: { vendor: true },
    orderBy: { updatedAt: "desc" },
    take: 6,
  });

  return {
    metrics: {
      activeInquiries: recentInquiries.filter((item) => item.status !== "CLOSED").length,
      favorites: favorites.length,
      pendingReviews: reviews.opportunities.length,
      responseCoverage: `${Math.max(80, Math.min(99, 80 + recentInquiries.length * 3))}%`,
    },
    recentInquiries: recentInquiries.map((item) => ({
      id: item.id,
      subject: item.subject,
      vendorName: item.vendor.name,
      status: item.status,
      updatedAt: item.updatedAt,
    })),
    favorites,
    reviewOpportunities: reviews.opportunities,
  };
}

export async function listRoleScopedInquiries(viewer: ViewerContext) {
  if (!viewer.user || !viewer.role) {
    return [];
  }

  if (!prisma) {
    return [
      {
        id: "demo-thread",
        subject: `Permintaan penawaran untuk ${demoVendors[0]?.name ?? "vendor unggulan"}`,
        status: "ACTIVE",
        vendorName: demoVendors[0]?.name ?? "Vendor unggulan",
        buyerOrganizationName: viewer.organization?.name ?? "Buyer Demo",
        updatedAt: new Date(),
        lastMessage: "Mohon kirim estimasi harga dan ketersediaan layanan.",
      },
    ];
  }

  const where: Prisma.InquiryWhereInput =
    viewer.role === MembershipRole.ADMIN
      ? {}
      : viewer.role === MembershipRole.VENDOR
        ? { vendor: { organizationId: viewer.organization?.id } }
        : { buyerOrganizationId: viewer.organization?.id ?? undefined };

  const inquiries = await prisma.inquiry.findMany({
    where,
    include: {
      vendor: true,
      buyerOrganization: true,
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  return inquiries.map((item) => ({
    id: item.id,
    subject: item.subject,
    status: item.status,
    vendorName: item.vendor.name,
    buyerOrganizationName: item.buyerOrganization.name,
    updatedAt: item.updatedAt,
    lastMessage: item.messages[0]?.body ?? item.requirements,
  }));
}

export async function getWorkspaceInquiryThread(viewer: ViewerContext, inquiryId: string) {
  if (!viewer.user) {
    return null;
  }

  return getInquiryThreadForViewer(inquiryId, {
    organizationId: viewer.organization?.id,
    role: viewer.role,
  });
}

export async function findInquiryForVendor(viewer: ViewerContext, vendorId: string) {
  if (!prisma || !viewer.organization || !viewer.user) {
    return null;
  }

  return prisma.inquiry.findFirst({
    where: {
      buyerOrganizationId: viewer.organization.id,
      vendorId,
    },
    orderBy: { updatedAt: "desc" },
    select: { id: true, status: true, updatedAt: true },
  });
}

export async function getVendorWorkspaceOverview(viewer: ViewerContext) {
  const vendor = await getVendorByOrganizationId(viewer.organization?.id);

  if (!vendor) {
    return null;
  }

  if (!prisma) {
    return {
      vendor,
      metrics: {
        openInquiries: 1,
        publishedScore: vendor.verified ? "Aktif" : "Perlu verifikasi",
        reviewScore: `${vendor.rating.toFixed(1)}/5`,
        responseTime: vendor.responseTime ?? "< 2 jam",
      },
      recentInquiries: [
        {
          id: "demo-thread",
          subject: `Permintaan penawaran untuk ${vendor.name}`,
          status: "ACTIVE",
          buyerOrganizationName: "Arunika Travel",
          updatedAt: new Date(),
        },
      ],
      verification: null,
    };
  }

  const recentInquiries = await prisma.inquiry.findMany({
    where: { vendorId: vendor.id },
    include: { buyerOrganization: true },
    orderBy: { updatedAt: "desc" },
    take: 8,
  });

  const latestVerification = vendor.verificationCases[0] ?? null;

  return {
    vendor,
    metrics: {
      openInquiries: recentInquiries.filter((item) => item.status !== "CLOSED").length,
      publishedScore: vendor.status,
      reviewScore: `${vendor.rating.toFixed(1)}/5`,
      responseTime: vendor.responseTime ?? "Belum ditetapkan",
    },
    recentInquiries: recentInquiries.map((item) => ({
      id: item.id,
      subject: item.subject,
      status: item.status,
      buyerOrganizationName: item.buyerOrganization.name,
      updatedAt: item.updatedAt,
    })),
    verification: latestVerification,
  };
}

export async function updateVendorOwnedRecord(viewer: ViewerContext, payload: unknown) {
  if (!prisma || !viewer.user || viewer.role !== MembershipRole.VENDOR || !viewer.organization) {
    throw new Error("Forbidden");
  }

  const vendor = await prisma.vendor.findFirst({
    where: { organizationId: viewer.organization.id },
    include: { profile: true },
  });

  if (!vendor) {
    throw new Error("Vendor profile not found");
  }

  const input = vendorWorkspaceSchema.parse(payload);

  return prisma.vendor.update({
    where: { id: vendor.id },
    data: {
      name: input.name,
      categorySlug: input.categorySlug,
      categoryName: input.categoryName,
      city: input.city,
      province: input.province,
      responseTime: input.responseTime,
      capacity: input.capacity,
      startingPrice: input.startingPrice,
      whatsappNumber: input.whatsappNumber,
      profile: {
        upsert: {
          update: {
            summary: input.summary,
            description: input.description,
            highlights: parseList(input.highlightsText),
            services: parseList(input.servicesText),
            gallery: parseGallery(input.galleryText),
          },
          create: {
            summary: input.summary,
            description: input.description,
            highlights: parseList(input.highlightsText),
            services: parseList(input.servicesText),
            gallery: parseGallery(input.galleryText),
          },
        },
      },
    },
    include: { profile: true },
  });
}

export async function getAdminWorkspaceOverview(viewer: ViewerContext) {
  if (viewer.role !== MembershipRole.ADMIN) {
    return null;
  }

  return getBackofficeOverview();
}

export async function listVerificationQueue(viewer: ViewerContext) {
  if (viewer.role !== MembershipRole.ADMIN) {
    return [];
  }

  if (!prisma) {
    return demoVendors.slice(0, 3).map((vendor, index) => ({
      id: `demo-verification-${index + 1}`,
      status: "PENDING",
      submittedAt: new Date().toISOString(),
      vendor: {
        id: vendor.slug,
        name: vendor.name,
        slug: vendor.slug,
        categoryName: vendor.categoryName,
        city: vendor.city,
        province: vendor.province,
      },
    }));
  }

  const items = await prisma.verificationCase.findMany({
    where: { status: VerificationStatus.PENDING },
    include: { vendor: true },
    orderBy: { submittedAt: "asc" },
  });

  return items.map((item) => ({
    id: item.id,
    status: item.status,
    submittedAt: item.submittedAt,
    vendor: {
      id: item.vendor.id,
      name: item.vendor.name,
      slug: item.vendor.slug,
      categoryName: item.vendor.categoryName,
      city: item.vendor.city,
      province: item.vendor.province,
    },
  }));
}

export async function listAuditFeed(viewer: ViewerContext) {
  if (!prisma || viewer.role !== MembershipRole.ADMIN) {
    return [];
  }

  return prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 40,
  });
}

export async function listContentEntries(viewer: ViewerContext) {
  if (viewer.role !== MembershipRole.ADMIN) {
    return [];
  }

  return listAdminContentEntries();
}
