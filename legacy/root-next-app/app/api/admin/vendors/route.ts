import { NextResponse } from "next/server";
import { createVendorRecord } from "../../../../lib/admin";
import { getViewerContext } from "../../../../lib/auth";
import { assertTrustedOrigin } from "../../../../lib/csrf";
import { readRequestPayload, prefersJson } from "../../../../lib/http";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Forbidden" ? 403 : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.redirect(new URL(`/admin?error=${encodeURIComponent(message)}`, request.url), 303);
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext("/admin");
    const payload = await readRequestPayload(request);
    const result = await createVendorRecord(viewer, payload);

    if (prefersJson(request)) {
      return NextResponse.json(result, { status: 201 });
    }

    return NextResponse.redirect(new URL(`/vendors/${result.slug}`, request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}
