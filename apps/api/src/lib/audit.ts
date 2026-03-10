import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export async function createAuditLog(input: {
  actorId?: string;
  organizationId?: string;
  targetType: string;
  targetId: string;
  action: string;
  metadata?: Prisma.InputJsonValue;
}) {
  if (!prisma) {
    return null;
  }

  return prisma.auditLog.create({
    data: {
      actorId: input.actorId,
      organizationId: input.organizationId,
      targetType: input.targetType,
      targetId: input.targetId,
      action: input.action,
      metadata: input.metadata as Prisma.InputJsonValue | undefined,
    },
  });
}
