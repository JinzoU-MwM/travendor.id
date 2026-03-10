import { NextResponse } from "next/server";
import { getViewerContext } from "../../../../../../lib/auth";
import { assertTrustedOrigin } from "../../../../../../lib/csrf";
import { readRequestPayload, prefersJson } from "../../../../../../lib/http";
import { approveVerification } from "../../../../../../lib/inquiries";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Forbidden" ? 403 : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.redirect(new URL(`/admin/verifications?error=${encodeURIComponent(message)}`, request.url), 303);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext("/admin/verifications");
    const payload = await readRequestPayload(request);
    const result = await approveVerification(viewer, id, payload);

    if (prefersJson(request)) {
      return NextResponse.json(result);
    }

    return NextResponse.redirect(new URL("/admin/verifications?verification=approved", request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

