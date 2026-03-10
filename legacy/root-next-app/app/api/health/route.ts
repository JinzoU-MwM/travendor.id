import { NextResponse } from "next/server";
import { env } from "../../../lib/env";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  let database = "disabled";

  if (prisma) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = "up";
    } catch {
      database = "down";
    }
  }

  return NextResponse.json({
    ok: database !== "down",
    timestamp: new Date().toISOString(),
    database,
    workos: env.workosEnabled ? "configured" : "disabled",
    sentry: env.sentryEnabled ? "configured" : "disabled",
    queue: env.databaseEnabled ? "available" : "disabled",
  });
}
