import fs from "node:fs/promises";
import path from "node:path";
import {
  PrismaClient,
  MembershipRole,
  OrganizationKind,
  ReviewStatus,
  VendorStatus,
  VerificationStatus,
  InquiryStatus,
} from "@prisma/client";

const prisma = new PrismaClient();
const root = process.cwd();

const categorySeed = [
  { slug: "transportasi", name: "Transportasi", description: "Armada dan mobilitas wisata", sortOrder: 1 },
  { slug: "hotel-venue", name: "Hotel & Venue", description: "Akomodasi dan venue grup", sortOrder: 2 },
  { slug: "teknologi", name: "Teknologi", description: "Sistem, audiovisual, dan operasional digital", sortOrder: 3 },
  { slug: "perlengkapan", name: "Perlengkapan", description: "Peralatan event dan kebutuhan lapangan", sortOrder: 4 },
  { slug: "tour-guide", name: "Tour Guide", description: "Pemandu wisata dan pengalaman lokal", sortOrder: 5 },
];

const contentSeed = [
  { key: "homepage.hero", title: "Homepage Hero", summary: "Narasi utama marketplace publik" },
  { key: "homepage.testimonials", title: "Homepage Testimonials", summary: "Kutipan buyer, vendor, dan admin" },
  { key: "support.faq", title: "FAQ", summary: "Pertanyaan penting untuk buyer dan vendor" },
];

async function main() {
  const seedPath = path.join(root, "src", "data", "demo-vendors.json");
  const vendors = JSON.parse(await fs.readFile(seedPath, "utf8"));

  for (const category of categorySeed) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  for (const entry of contentSeed) {
    await prisma.contentEntry.upsert({
      where: { key: entry.key },
      update: entry,
      create: entry,
    });
  }

  const adminOrg = await prisma.organization.upsert({
    where: { slug: "travendor-platform" },
    update: {},
    create: {
      slug: "travendor-platform",
      name: "Travendor Platform",
      kind: OrganizationKind.PLATFORM,
    },
  });

  const buyerOrg = await prisma.organization.upsert({
    where: { slug: "arunika-travel" },
    update: {},
    create: {
      slug: "arunika-travel",
      name: "Arunika Travel",
      kind: OrganizationKind.BUYER,
    },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: process.env.SEED_ADMIN_EMAIL ?? "admin@travendor.local" },
    update: {},
    create: {
      email: process.env.SEED_ADMIN_EMAIL ?? "admin@travendor.local",
      firstName: "Platform",
      lastName: "Admin",
    },
  });

  const buyerUser = await prisma.user.upsert({
    where: { email: process.env.SEED_BUYER_EMAIL ?? "buyer@travendor.local" },
    update: {},
    create: {
      email: process.env.SEED_BUYER_EMAIL ?? "buyer@travendor.local",
      firstName: "Buyer",
      lastName: "Demo",
    },
  });

  await prisma.membership.upsert({
    where: {
      organizationId_userId: {
        organizationId: adminOrg.id,
        userId: adminUser.id,
      },
    },
    update: { role: MembershipRole.ADMIN },
    create: {
      organizationId: adminOrg.id,
      userId: adminUser.id,
      role: MembershipRole.ADMIN,
    },
  });

  await prisma.membership.upsert({
    where: {
      organizationId_userId: {
        organizationId: buyerOrg.id,
        userId: buyerUser.id,
      },
    },
    update: { role: MembershipRole.BUYER },
    create: {
      organizationId: buyerOrg.id,
      userId: buyerUser.id,
      role: MembershipRole.BUYER,
    },
  });

  for (const vendor of vendors) {
    const vendorOrg = await prisma.organization.upsert({
      where: { slug: `vendor-${vendor.slug}` },
      update: {},
      create: {
        slug: `vendor-${vendor.slug}`,
        name: vendor.name,
        kind: OrganizationKind.VENDOR,
      },
    });

    const createdVendor = await prisma.vendor.upsert({
      where: { slug: vendor.slug },
      update: {
        name: vendor.name,
        categorySlug: vendor.categorySlug,
        categoryName: vendor.categoryName,
        city: vendor.city,
        province: vendor.province,
        whatsappNumber: vendor.whatsappNumber,
        verified: vendor.verified,
        premium: vendor.premium,
        rating: vendor.rating,
        reviewCount: vendor.reviewCount,
        responseTime: vendor.responseTime,
        startingPrice: vendor.startingPrice,
        capacity: vendor.capacity,
        status: vendor.verified ? VendorStatus.PUBLISHED : VendorStatus.DRAFT,
        publishedAt: vendor.verified ? new Date() : null,
        organizationId: vendorOrg.id,
      },
      create: {
        slug: vendor.slug,
        name: vendor.name,
        categorySlug: vendor.categorySlug,
        categoryName: vendor.categoryName,
        city: vendor.city,
        province: vendor.province,
        whatsappNumber: vendor.whatsappNumber,
        verified: vendor.verified,
        premium: vendor.premium,
        rating: vendor.rating,
        reviewCount: vendor.reviewCount,
        responseTime: vendor.responseTime,
        startingPrice: vendor.startingPrice,
        capacity: vendor.capacity,
        status: vendor.verified ? VendorStatus.PUBLISHED : VendorStatus.DRAFT,
        publishedAt: vendor.verified ? new Date() : null,
        organizationId: vendorOrg.id,
      },
    });

    await prisma.vendorProfile.upsert({
      where: { vendorId: createdVendor.id },
      update: {
        summary: vendor.summary,
        description: vendor.description,
        highlights: vendor.highlights,
        services: vendor.services,
        gallery: vendor.gallery,
      },
      create: {
        vendorId: createdVendor.id,
        summary: vendor.summary,
        description: vendor.description,
        highlights: vendor.highlights,
        services: vendor.services,
        gallery: vendor.gallery,
      },
    });

    await prisma.verificationCase.upsert({
      where: { id: `seed-${createdVendor.id}` },
      update: {
        status: vendor.verified ? VerificationStatus.APPROVED : VerificationStatus.PENDING,
        decidedAt: vendor.verified ? new Date() : null,
        decidedById: vendor.verified ? adminUser.id : null,
      },
      create: {
        id: `seed-${createdVendor.id}`,
        vendorId: createdVendor.id,
        status: vendor.verified ? VerificationStatus.APPROVED : VerificationStatus.PENDING,
        decidedAt: vendor.verified ? new Date() : null,
        decidedById: vendor.verified ? adminUser.id : null,
        notes: vendor.verified ? "Imported from demo seed" : "Waiting for admin review",
      },
    });

    await prisma.review.deleteMany({ where: { vendorId: createdVendor.id } });
    await prisma.review.createMany({
      data: vendor.reviews.map((review) => ({
        vendorId: createdVendor.id,
        buyerOrganizationId: buyerOrg.id,
        authorUserId: buyerUser.id,
        authorName: review.author,
        authorCompany: review.company,
        rating: review.rating,
        comment: review.comment,
        status: ReviewStatus.PUBLISHED,
      })),
    });
  }

  const publishedVendors = await prisma.vendor.findMany({
    where: { status: VendorStatus.PUBLISHED },
    orderBy: { createdAt: "asc" },
    take: 3,
  });

  await prisma.favorite.deleteMany({ where: { userId: buyerUser.id } });
  for (const vendor of publishedVendors.slice(0, 2)) {
    await prisma.favorite.create({
      data: {
        userId: buyerUser.id,
        organizationId: buyerOrg.id,
        vendorId: vendor.id,
      },
    });
  }

  const firstVendor = publishedVendors[0];
  if (firstVendor) {
    const inquiry = await prisma.inquiry.create({
      data: {
        buyerOrganizationId: buyerOrg.id,
        vendorId: firstVendor.id,
        requesterId: buyerUser.id,
        subject: `Permintaan penawaran untuk ${firstVendor.name}`,
        requirements: "Mohon kirim estimasi harga, ketersediaan, dan opsi layanan tambahan untuk kebutuhan group corporate trip bulan depan.",
        status: InquiryStatus.ACTIVE,
        messages: {
          create: [
            {
              authorId: buyerUser.id,
              authorRole: MembershipRole.BUYER,
              body: "Mohon kirim estimasi harga, ketersediaan, dan opsi layanan tambahan untuk kebutuhan group corporate trip bulan depan.",
            },
          ],
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: buyerUser.id,
        organizationId: buyerOrg.id,
        targetType: "inquiry",
        targetId: inquiry.id,
        action: "inquiry.seeded",
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

