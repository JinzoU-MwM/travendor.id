import { Prisma, ReviewStatus, VendorStatus } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { demoVendors, type DemoVendorRecord, type GalleryItem, type PublicReview } from "./demo-vendors";
import { prisma } from "./prisma";
import { vendorPublishSchema } from "./schemas";
import { withSpan } from "./telemetry";

export const VENDOR_CACHE_TAG = "vendors";
const DEFAULT_PAGE_SIZE = 6;
const MAX_PAGE_SIZE = 24;

export type VendorSearchInput = {
  q?: string;
  category?: string;
  city?: string;
  verified?: boolean;
  page?: number;
  pageSize?: number;
  priceMax?: number;
  ratingMin?: number;
};

export type PublicVendorListItem = {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  city: string;
  province: string;
  verified: boolean;
  premium: boolean;
  rating: number;
  reviewCount: number;
  responseTime: string | null;
  startingPrice: number | null;
  capacity: string | null;
  summary: string;
};

export type PublicVendorDetail = PublicVendorListItem & {
  description: string;
  highlights: string[];
  services: string[];
  gallery: GalleryItem[];
  reviews: PublicReview[];
  whatsappAvailable: boolean;
};

export type VendorSearchResult = {
  items: PublicVendorListItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  cityOptions: string[];
};

function normalizeSearch(input: VendorSearchInput) {
  const page = Number.isFinite(input.page) ? Math.max(1, Number(input.page)) : 1;
  const pageSize = Number.isFinite(input.pageSize)
    ? Math.max(1, Math.min(MAX_PAGE_SIZE, Number(input.pageSize)))
    : DEFAULT_PAGE_SIZE;
  const priceMax = Number.isFinite(input.priceMax) ? Math.max(0, Number(input.priceMax)) : undefined;
  const ratingMin = Number.isFinite(input.ratingMin) ? Math.min(5, Math.max(0, Number(input.ratingMin))) : undefined;

  return {
    q: input.q?.trim() ?? "",
    category: input.category?.trim().toLowerCase() ?? "",
    city: input.city?.trim().toLowerCase() ?? "",
    verified: Boolean(input.verified),
    page,
    pageSize,
    priceMax,
    ratingMin,
  };
}

function matchesQuery(vendor: DemoVendorRecord, query: string) {
  if (!query) {
    return true;
  }

  const haystack = [
    vendor.name,
    vendor.summary,
    vendor.description,
    vendor.city,
    vendor.province,
    vendor.categoryName,
    vendor.services.join(" "),
    vendor.highlights.join(" "),
  ]
    .join(" ")
    .toLowerCase();

  return query
    .split(/\s+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

function demoToListItem(vendor: DemoVendorRecord): PublicVendorListItem {
  return {
    id: vendor.slug,
    slug: vendor.slug,
    name: vendor.name,
    categorySlug: vendor.categorySlug,
    categoryName: vendor.categoryName,
    city: vendor.city,
    province: vendor.province,
    verified: vendor.verified,
    premium: vendor.premium,
    rating: vendor.rating,
    reviewCount: vendor.reviewCount,
    responseTime: vendor.responseTime,
    startingPrice: vendor.startingPrice,
    capacity: vendor.capacity,
    summary: vendor.summary,
  };
}

function demoToDetail(vendor: DemoVendorRecord): PublicVendorDetail {
  return {
    ...demoToListItem(vendor),
    description: vendor.description,
    highlights: vendor.highlights,
    services: vendor.services,
    gallery: vendor.gallery,
    reviews: vendor.reviews,
    whatsappAvailable: Boolean(vendor.whatsappNumber),
  };
}

function listDemoVendors(input: VendorSearchInput): VendorSearchResult {
  const normalized = normalizeSearch(input);
  const filtered = demoVendors
    .filter((vendor) => matchesQuery(vendor, normalized.q.toLowerCase()))
    .filter((vendor) => !normalized.category || vendor.categorySlug === normalized.category)
    .filter(
      (vendor) =>
        !normalized.city ||
        vendor.city.toLowerCase() === normalized.city ||
        vendor.province.toLowerCase() === normalized.city,
    )
    .filter((vendor) => !normalized.verified || vendor.verified)
    .filter((vendor) => !normalized.priceMax || (vendor.startingPrice ?? Number.MAX_SAFE_INTEGER) <= normalized.priceMax)
    .filter((vendor) => !normalized.ratingMin || vendor.rating >= normalized.ratingMin)
    .sort((left, right) => {
      if (Number(right.premium) !== Number(left.premium)) {
        return Number(right.premium) - Number(left.premium);
      }
      if (Number(right.verified) !== Number(left.verified)) {
        return Number(right.verified) - Number(left.verified);
      }
      return right.rating - left.rating;
    });

  const start = (normalized.page - 1) * normalized.pageSize;
  const items = filtered.slice(start, start + normalized.pageSize).map(demoToListItem);
  const cityOptions = Array.from(new Set(demoVendors.map((vendor) => vendor.city))).sort((left, right) =>
    left.localeCompare(right, "id-ID"),
  );

  return {
    items,
    total: filtered.length,
    page: normalized.page,
    pageSize: normalized.pageSize,
    pageCount: Math.max(1, Math.ceil(filtered.length / normalized.pageSize)),
    cityOptions,
  };
}

function buildDatabaseWhere(input: ReturnType<typeof normalizeSearch>): Prisma.VendorWhereInput {
  const queryTerms = input.q
    .split(/\s+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const where: Prisma.VendorWhereInput = {
    status: VendorStatus.PUBLISHED,
    ...(input.verified ? { verified: true } : {}),
    ...(input.category
      ? {
          categorySlug: {
            equals: input.category,
            mode: Prisma.QueryMode.insensitive,
          },
        }
      : {}),
    ...(input.city
      ? {
          OR: [
            { city: { equals: input.city, mode: Prisma.QueryMode.insensitive } },
            { province: { equals: input.city, mode: Prisma.QueryMode.insensitive } },
          ],
        }
      : {}),
    ...(input.priceMax
      ? {
          startingPrice: {
            lte: input.priceMax,
          },
        }
      : {}),
    ...(input.ratingMin
      ? {
          rating: {
            gte: input.ratingMin,
          },
        }
      : {}),
  };

  if (queryTerms.length > 0) {
    where.AND = queryTerms.map((term) => ({
      OR: [
        { name: { contains: term, mode: Prisma.QueryMode.insensitive } },
        { categoryName: { contains: term, mode: Prisma.QueryMode.insensitive } },
        { city: { contains: term, mode: Prisma.QueryMode.insensitive } },
        { province: { contains: term, mode: Prisma.QueryMode.insensitive } },
        {
          profile: {
            is: {
              OR: [
                { summary: { contains: term, mode: Prisma.QueryMode.insensitive } },
                { description: { contains: term, mode: Prisma.QueryMode.insensitive } },
                { services: { has: term } },
                { highlights: { has: term } },
              ],
            },
          },
        },
      ],
    }));
  }

  return where;
}

async function listDatabaseVendors(input: VendorSearchInput): Promise<VendorSearchResult> {
  if (!prisma) {
    return listDemoVendors(input);
  }

  const normalized = normalizeSearch(input);
  const where = buildDatabaseWhere(normalized);
  const skip = (normalized.page - 1) * normalized.pageSize;

  const [items, total, cityRows] = await Promise.all([
    prisma.vendor.findMany({
      where,
      include: {
        profile: true,
      },
      orderBy: [{ premium: "desc" }, { verified: "desc" }, { rating: "desc" }, { updatedAt: "desc" }],
      skip,
      take: normalized.pageSize,
    }),
    prisma.vendor.count({ where }),
    prisma.vendor.findMany({
      where: { status: VendorStatus.PUBLISHED },
      select: { city: true },
      distinct: ["city"],
      orderBy: { city: "asc" },
    }),
  ]);

  return {
    items: items.map((vendor) => ({
      id: vendor.id,
      slug: vendor.slug,
      name: vendor.name,
      categorySlug: vendor.categorySlug,
      categoryName: vendor.categoryName,
      city: vendor.city,
      province: vendor.province,
      verified: vendor.verified,
      premium: vendor.premium,
      rating: vendor.rating,
      reviewCount: vendor.reviewCount,
      responseTime: vendor.responseTime,
      startingPrice: vendor.startingPrice,
      capacity: vendor.capacity,
      summary: vendor.profile?.summary ?? "Ringkasan vendor belum tersedia.",
    })),
    total,
    page: normalized.page,
    pageSize: normalized.pageSize,
    pageCount: Math.max(1, Math.ceil(total / normalized.pageSize)),
    cityOptions: cityRows.map((row) => row.city),
  };
}

async function getDatabaseVendorBySlug(slug: string): Promise<PublicVendorDetail | null> {
  if (!prisma) {
    const vendor = demoVendors.find((item) => item.slug === slug);
    return vendor ? demoToDetail(vendor) : null;
  }

  const vendor = await prisma.vendor.findFirst({
    where: {
      slug,
      status: VendorStatus.PUBLISHED,
    },
    include: {
      profile: true,
      reviews: {
        where: { status: ReviewStatus.PUBLISHED },
        orderBy: { createdAt: "desc" },
        take: 6,
      },
    },
  });

  if (!vendor || !vendor.profile) {
    return null;
  }

  return {
    id: vendor.id,
    slug: vendor.slug,
    name: vendor.name,
    categorySlug: vendor.categorySlug,
    categoryName: vendor.categoryName,
    city: vendor.city,
    province: vendor.province,
    verified: vendor.verified,
    premium: vendor.premium,
    rating: vendor.rating,
    reviewCount: vendor.reviewCount,
    responseTime: vendor.responseTime,
    startingPrice: vendor.startingPrice,
    capacity: vendor.capacity,
    summary: vendor.profile.summary,
    description: vendor.profile.description,
    highlights: vendor.profile.highlights,
    services: vendor.profile.services,
    gallery: Array.isArray(vendor.profile.gallery) ? (vendor.profile.gallery as GalleryItem[]) : [],
    reviews: vendor.reviews.map((review) => ({
      author: review.authorName,
      company: review.authorCompany,
      rating: review.rating,
      comment: review.comment,
    })),
    whatsappAvailable: Boolean(vendor.whatsappNumber),
  };
}

async function getDatabaseRelatedVendors(slug: string, categorySlug: string) {
  if (!prisma) {
    return demoVendors
      .filter((item) => item.slug !== slug && item.categorySlug === categorySlug)
      .slice(0, 3)
      .map(demoToListItem);
  }

  const vendors = await prisma.vendor.findMany({
    where: {
      slug: { not: slug },
      categorySlug,
      status: VendorStatus.PUBLISHED,
    },
    include: {
      profile: true,
    },
    orderBy: [{ premium: "desc" }, { rating: "desc" }],
    take: 3,
  });

  return vendors.map((vendor) => ({
    id: vendor.id,
    slug: vendor.slug,
    name: vendor.name,
    categorySlug: vendor.categorySlug,
    categoryName: vendor.categoryName,
    city: vendor.city,
    province: vendor.province,
    verified: vendor.verified,
    premium: vendor.premium,
    rating: vendor.rating,
    reviewCount: vendor.reviewCount,
    responseTime: vendor.responseTime,
    startingPrice: vendor.startingPrice,
    capacity: vendor.capacity,
    summary: vendor.profile?.summary ?? "Ringkasan vendor belum tersedia.",
  }));
}

const listPublishedVendorsCached = unstable_cache(
  async (serializedInput: string) => listDatabaseVendors(JSON.parse(serializedInput) as VendorSearchInput),
  ["published-vendors"],
  { revalidate: 300, tags: [VENDOR_CACHE_TAG] },
);

const getPublishedVendorBySlugCached = unstable_cache(
  async (slug: string) => getDatabaseVendorBySlug(slug),
  ["published-vendor-by-slug"],
  { revalidate: 300, tags: [VENDOR_CACHE_TAG] },
);

export async function listPublishedVendors(input: VendorSearchInput = {}) {
  return withSpan(
    "catalog.listPublishedVendors",
    { hasQuery: Boolean(input.q), page: input.page ?? 1, priceMax: input.priceMax, ratingMin: input.ratingMin },
    async () => listPublishedVendorsCached(JSON.stringify(normalizeSearch(input))),
  );
}

export async function getPublishedVendorBySlug(slug: string) {
  return withSpan("catalog.getPublishedVendorBySlug", { slug }, async () => getPublishedVendorBySlugCached(slug));
}

export async function getRelatedPublishedVendors(slug: string, categorySlug: string) {
  return withSpan("catalog.getRelatedPublishedVendors", { slug, categorySlug }, async () =>
    getDatabaseRelatedVendors(slug, categorySlug),
  );
}

export async function getFeaturedVendors(limit = 3) {
  const result = await listPublishedVendors({ page: 1, pageSize: limit });
  const featured = result.items.filter((item) => item.premium).slice(0, limit);
  return featured.length > 0 ? featured : result.items.slice(0, limit);
}

export async function getPublicVendorIds() {
  if (!prisma) {
    return demoVendors.map((vendor) => ({ slug: vendor.slug }));
  }

  return prisma.vendor.findMany({
    where: { status: VendorStatus.PUBLISHED },
    select: { slug: true },
    orderBy: { slug: "asc" },
  });
}

export async function getVendorHandoffDestination(vendorId: string) {
  if (!prisma) {
    const vendor = demoVendors.find((item) => item.slug === vendorId);
    return vendor?.whatsappNumber ?? null;
  }

  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    select: { whatsappNumber: true },
  });

  return vendor?.whatsappNumber ?? null;
}

export async function validateVendorPayload(payload: unknown) {
  const parsed = vendorPublishSchema.parse(payload);

  if (!prisma) {
    return parsed;
  }

  const existing = await prisma.vendor.findFirst({
    where: { slug: parsed.slug },
    select: { id: true },
  });

  if (existing) {
    throw new Error("Vendor slug already exists");
  }

  return parsed;
}

export function buildWhatsAppLink(vendorName: string, destination: string) {
  const message = encodeURIComponent(
    `Halo ${vendorName}, saya melanjutkan diskusi dari Travendor dan ingin membahas kebutuhan operasional perjalanan kami.`,
  );
  return `https://wa.me/${destination}?text=${message}`;
}

