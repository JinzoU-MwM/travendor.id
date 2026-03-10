import { NextResponse } from "next/server";
import { getViewerContext } from "../../../../../../lib/auth";
import { assertTrustedOrigin } from "../../../../../../lib/csrf";
import { readRequestPayload, prefersJson } from "../../../../../../lib/http";
import { requestWhatsAppHandoff } from "../../../../../../lib/inquiries";
import { getInquiryPathForRole } from "../../../../../../lib/workspaces";

function buildErrorResponse(request: Request, inquiryId: string, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Authentication required" ? 401 : message === "Forbidden" ? 403 : message === "Inquiry not found" ? 404 : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.redirect(new URL(`/buyer/inquiries/${inquiryId}?error=${encodeURIComponent(message)}`, request.url), 303);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext(`/buyer/inquiries/${id}`);
    const payload = await readRequestPayload(request);
    const result = await requestWhatsAppHandoff(viewer, id, payload);
    const destination = getInquiryPathForRole(viewer.role, id);

    if (prefersJson(request)) {
      return NextResponse.json({ ...result, destination });
    }

    return NextResponse.redirect(result.url ? new URL(result.url) : new URL(destination, request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, id, error);
  }
}


