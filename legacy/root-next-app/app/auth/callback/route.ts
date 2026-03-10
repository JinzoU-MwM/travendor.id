import { NextRequest, NextResponse } from "next/server";
import { handleAuth } from "@workos-inc/authkit-nextjs";
import { env } from "../../../lib/env";

export async function GET(request: NextRequest) {
  if (!env.workosEnabled) {
    return NextResponse.json({ error: "WorkOS is not configured" }, { status: 503 });
  }

  const handler = handleAuth({ returnPathname: "/dashboard" });
  return handler(request);
}

