import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import type { ViewerContext } from "./auth";
import { createAuditLog } from "./audit";
import { prisma } from "./prisma";
import { z } from "zod";

const contentEntrySchema = z.object({
  key: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2).max(180),
  summary: z.string().trim().max(400).optional(),
  bodyText: z.string().trim().optional(),
  status: z.string().trim().min(2).max(32).default("LIVE"),
});

export type PublicContentFallback = {
  title: string;
  summary?: string;
};

function assertAdmin(viewer: ViewerContext) {
  if (!prisma || !viewer.user || viewer.role !== "ADMIN") {
    throw new Error("Forbidden");
  }
}

function parseBody(bodyText?: string) {
  if (!bodyText?.trim()) {
    return Prisma.JsonNull;
  }

  try {
    return JSON.parse(bodyText) as Prisma.InputJsonValue;
  } catch {
    return { text: bodyText.trim() } as Prisma.InputJsonValue;
  }
}

export async function listAdminContentEntries() {
  if (!prisma) {
    return [];
  }

  return prisma.contentEntry.findMany({
    orderBy: { key: "asc" },
  });
}

export async function createContentEntry(viewer: ViewerContext, payload: unknown) {
  assertAdmin(viewer);
  const input = contentEntrySchema.parse(payload);

  const entry = await prisma!.contentEntry.create({
    data: {
      key: input.key,
      title: input.title,
      summary: input.summary,
      body: parseBody(input.bodyText),
      status: input.status,
    },
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "content_entry",
    targetId: entry.id,
    action: "content.created",
    metadata: { key: entry.key } as Prisma.InputJsonValue,
  });

  revalidatePath("/");
  return entry;
}

export async function updateContentEntry(viewer: ViewerContext, entryId: string, payload: unknown) {
  assertAdmin(viewer);
  const input = contentEntrySchema.parse(payload);

  const entry = await prisma!.contentEntry.update({
    where: { id: entryId },
    data: {
      key: input.key,
      title: input.title,
      summary: input.summary,
      body: parseBody(input.bodyText),
      status: input.status,
    },
  });

  await createAuditLog({
    actorId: viewer.user!.id,
    organizationId: viewer.organization?.id,
    targetType: "content_entry",
    targetId: entry.id,
    action: "content.updated",
    metadata: { key: entry.key } as Prisma.InputJsonValue,
  });

  revalidatePath("/");
  return entry;
}

export async function getPublicContentEntry<T extends PublicContentFallback>(key: string, fallback: T): Promise<T> {
  if (!prisma) {
    return fallback;
  }

  const entry = await prisma.contentEntry.findUnique({
    where: { key },
    select: { title: true, summary: true, status: true },
  });

  if (!entry || entry.status !== "LIVE") {
    return fallback;
  }

  return {
    ...fallback,
    title: entry.title,
    summary: entry.summary ?? fallback.summary,
  };
}
