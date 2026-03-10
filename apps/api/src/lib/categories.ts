import { Prisma } from "@prisma/client";
import { revalidateTag } from "./cache";
import { categories as seedCategories } from "../data/site-data";
import type { ViewerContext } from "./auth";
import { createAuditLog } from "./audit";
import { VENDOR_CACHE_TAG } from "./catalog";
import { prisma } from "./prisma";
import { categoryAdminSchema } from "./schemas";

export type AdminCategoryRecord = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  vendorCount: number;
};

export type PublicCategoryRecord = {
  slug: string;
  name: string;
  marker: string;
  description: string;
  spotlight: string;
};

function assertAdmin(viewer: ViewerContext) {
  if (!prisma || !viewer.user || viewer.role !== "ADMIN") {
    throw new Error("Forbidden");
  }
}

export async function listPublicCategories(): Promise<PublicCategoryRecord[]> {
  if (!prisma) {
    return seedCategories;
  }

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  if (categories.length === 0) {
    return seedCategories;
  }

  return categories.map((category, index) => ({
    slug: category.slug,
    name: category.name,
    marker: String(index + 1).padStart(2, "0"),
    description: category.description ?? `Vendor untuk kategori ${category.name}.`,
    spotlight: category.description ?? `Temukan vendor ${category.name} yang relevan untuk kebutuhan operasional perjalanan Anda.`,
  }));
}

export async function listAdminCategories(): Promise<AdminCategoryRecord[]> {
  if (!prisma) {
    return seedCategories.map((category, index) => ({
      id: category.slug,
      slug: category.slug,
      name: category.name,
      icon: null,
      description: category.description,
      sortOrder: index,
      isActive: true,
      vendorCount: 0,
    }));
  }

  const [categories, counts] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.vendor.groupBy({
      by: ["categorySlug"],
      _count: { _all: true },
    }),
  ]);

  const countMap = new Map(counts.map((item) => [item.categorySlug, item._count._all]));

  return categories.map((category) => ({
    ...category,
    vendorCount: countMap.get(category.slug) ?? 0,
  }));
}

export async function createCategory(viewer: ViewerContext, payload: unknown) {
  assertAdmin(viewer);
  const input = categoryAdminSchema.parse(payload);

  const category = await prisma!.category.create({
    data: input,
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "category",
    targetId: category.id,
    action: "category.created",
    metadata: input as Prisma.InputJsonValue,
  });

  revalidateTag(VENDOR_CACHE_TAG);
  return category;
}

export async function updateCategory(viewer: ViewerContext, categoryId: string, payload: unknown) {
  assertAdmin(viewer);
  const input = categoryAdminSchema.parse(payload);

  const category = await prisma!.category.update({
    where: { id: categoryId },
    data: input,
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "category",
    targetId: category.id,
    action: "category.updated",
    metadata: input as Prisma.InputJsonValue,
  });

  revalidateTag(VENDOR_CACHE_TAG);
  return category;
}
