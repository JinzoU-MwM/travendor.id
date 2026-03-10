import { z } from "zod";

const booleanFromForm = z
  .union([z.boolean(), z.string()])
  .transform((value) => value === true || value === "true" || value === "on")
  .optional();

const optionalNumberFromForm = z
  .union([z.number(), z.string()])
  .transform((value) => {
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : undefined;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      return undefined;
    }

    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : undefined;
  })
  .optional();

export const inquiryCreateSchema = z
  .object({
    vendorId: z.string().cuid().optional(),
    vendorSlug: z.string().min(2).optional(),
    subject: z.string().trim().min(5).max(120),
    requirements: z.string().trim().min(20).max(4000),
  })
  .refine((value) => value.vendorId || value.vendorSlug, {
    message: "Vendor target is required",
    path: ["vendorId"],
  });

export const inquiryMessageSchema = z.object({
  body: z.string().trim().min(1).max(4000),
});

export const handoffSchema = z.object({
  destination: z.string().trim().min(5).max(64).optional(),
});

export const verificationDecisionSchema = z.object({
  notes: z.string().trim().max(1000).optional(),
  rejectionReason: z.string().trim().max(1000).optional(),
});

export const vendorPublishSchema = z.object({
  slug: z.string().trim().min(3).max(80),
  name: z.string().trim().min(2).max(120),
  categorySlug: z.string().trim().min(2).max(64),
  categoryName: z.string().trim().min(2).max(64),
  city: z.string().trim().min(2).max(64),
  province: z.string().trim().min(2).max(64),
  summary: z.string().trim().min(16).max(240),
  description: z.string().trim().min(32).max(4000),
  highlights: z.array(z.string().trim().min(3).max(180)).min(2),
  services: z.array(z.string().trim().min(2).max(120)).min(2),
  gallery: z.array(
    z.object({
      label: z.string().trim().min(2).max(120),
      tone: z.string().trim().min(2).max(32),
    }),
  ).min(1),
  responseTime: z.string().trim().min(2).max(64).optional(),
  capacity: z.string().trim().min(2).max(64).optional(),
  startingPrice: z.number().int().nonnegative().optional(),
  premium: z.boolean().default(false),
  whatsappNumber: z.string().trim().min(8).max(32).optional(),
});

export const vendorWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  categorySlug: z.string().trim().min(2).max(64),
  categoryName: z.string().trim().min(2).max(64),
  city: z.string().trim().min(2).max(64),
  province: z.string().trim().min(2).max(64),
  summary: z.string().trim().min(16).max(240),
  description: z.string().trim().min(32).max(4000),
  highlightsText: z.string().trim().min(8).max(3000),
  servicesText: z.string().trim().min(8).max(3000),
  galleryText: z.string().trim().min(4).max(3000),
  responseTime: z.string().trim().min(2).max(64).optional(),
  capacity: z.string().trim().min(2).max(64).optional(),
  startingPrice: optionalNumberFromForm,
  whatsappNumber: z.string().trim().min(8).max(32).optional(),
});

export const reviewModerationSchema = z.object({
  status: z.enum(["PUBLISHED", "HIDDEN"]),
  note: z.string().trim().max(1000).optional(),
});

export const vendorAdminSchema = vendorPublishSchema.extend({
  organizationName: z.string().trim().min(2).max(120).optional(),
  publish: z.boolean().optional(),
  verified: z.boolean().optional(),
});

export const buyerReviewSchema = z.object({
  vendorId: z.string().cuid(),
  inquiryId: z.string().cuid().optional(),
  rating: z
    .union([z.number(), z.string()])
    .transform((value) => Number(value))
    .pipe(z.number().min(1).max(5)),
  comment: z.string().trim().min(24).max(2000),
});

export const favoriteMutationSchema = z.object({
  vendorId: z.string().cuid(),
  intent: z.enum(["save", "remove"]).default("save"),
});

export const categoryAdminSchema = z.object({
  slug: z.string().trim().min(2).max(64),
  name: z.string().trim().min(2).max(120),
  icon: z.string().trim().max(32).optional(),
  description: z.string().trim().max(280).optional(),
  sortOrder: optionalNumberFromForm.transform((value) => value ?? 0),
  isActive: booleanFromForm.default(true),
});

export const catalogFilterSchema = z.object({
  q: z.string().trim().optional(),
  category: z.string().trim().optional(),
  city: z.string().trim().optional(),
  verified: booleanFromForm.default(false),
  page: optionalNumberFromForm.transform((value) => value ?? 1),
  pageSize: optionalNumberFromForm.transform((value) => value ?? 6),
  priceMax: optionalNumberFromForm,
  ratingMin: optionalNumberFromForm,
});

