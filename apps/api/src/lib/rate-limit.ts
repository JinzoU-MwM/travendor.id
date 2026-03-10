import { prisma } from "./prisma";

const FALLBACK_LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;

const memoryLimiter = new Map<string, number[]>();

export async function assertInquiryRateLimit(key: string) {
  if (prisma) {
    const since = new Date(Date.now() - WINDOW_MS);
    const recentCount = await prisma.inquiry.count({
      where: {
        requesterId: key,
        createdAt: {
          gte: since,
        },
      },
    });

    if (recentCount >= FALLBACK_LIMIT) {
      throw new Error("Inquiry rate limit exceeded");
    }

    return;
  }

  const now = Date.now();
  const current = (memoryLimiter.get(key) ?? []).filter((item) => item > now - WINDOW_MS);

  if (current.length >= FALLBACK_LIMIT) {
    throw new Error("Inquiry rate limit exceeded");
  }

  current.push(now);
  memoryLimiter.set(key, current);
}
