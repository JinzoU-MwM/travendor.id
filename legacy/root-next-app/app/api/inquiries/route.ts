import { NextResponse } from "next/server";
import { assertTrustedOrigin } from "../../../lib/csrf";
import { getViewerContext } from "../../../lib/auth";
import { readRequestPayload, prefersJson } from "../../../lib/http";
import { createInquiry } from "../../../lib/inquiries";
import { getInquiryPathForRole, listRoleScopedInquiries } from "../../../lib/workspaces";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status =
    message === "Authentication required"
      ? 401
      : message === "Database is not configured"
        ? 503
        : message.includes("rate limit")
          ? 429
          : message === "Vendor not found"
            ? 404
            : message === "Only buyers and admins can create inquiries" || message === "Forbidden"
              ? 403
              : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.redirect(new URL(`/vendors?error=${encodeURIComponent(message)}`, request.url), 303);
}

export async function GET(request: Request) {
  try {
    const viewer = await getViewerContext("/buyer/inquiries");
    if (!viewer.isAuthenticated || !viewer.user) {
      throw new Error("Authentication required");
    }

    const inquiries = await listRoleScopedInquiries(viewer);
    return NextResponse.json({ items: inquiries });
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext("/vendors");
    const payload = await readRequestPayload(request);
    const inquiry = await createInquiry(viewer, payload);
    const destination = getInquiryPathForRole(viewer.role, inquiry.id);

    if (prefersJson(request)) {
      return NextResponse.json({ inquiryId: inquiry.id, destination }, { status: 201 });
    }

    return NextResponse.redirect(new URL(destination, request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

