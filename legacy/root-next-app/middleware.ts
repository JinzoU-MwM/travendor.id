import { NextRequest, NextResponse } from "next/server";
import { authkit, handleAuthkitHeaders } from "@workos-inc/authkit-nextjs";
import { env } from "./lib/env";

const protectedPrefixes = ["/backoffice", "/api/inquiries", "/api/admin"];

export default async function middleware(request: NextRequest) {
  if (!env.workosEnabled) {
    return NextResponse.next();
  }

  const { session, headers, authorizationUrl } = await authkit(request);
  const isProtected = protectedPrefixes.some((prefix) => request.nextUrl.pathname.startsWith(prefix));

  if (isProtected && !session.user && authorizationUrl) {
    return handleAuthkitHeaders(request, headers, { redirect: authorizationUrl });
  }

  return handleAuthkitHeaders(request, headers);
}

export const config = {
  matcher: ["/backoffice/:path*", "/api/inquiries/:path*", "/api/admin/:path*"],
};
