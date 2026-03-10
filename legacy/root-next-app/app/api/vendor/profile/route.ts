import { NextResponse } from "next/server";
import { getViewerContext } from "../../../../lib/auth";
import { assertTrustedOrigin } from "../../../../lib/csrf";
import { readRequestPayload, prefersJson } from "../../../../lib/http";
import { updateVendorOwnedRecord } from "../../../../lib/workspaces";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Forbidden" ? 403 : message === "Vendor profile not found" ? 404 : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.redirect(new URL(`/vendor/profile?error=${encodeURIComponent(message)}`, request.url), 303);
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext("/vendor/profile");
    const payload = await readRequestPayload(request);
    const result = await updateVendorOwnedRecord(viewer, payload);

    if (prefersJson(request)) {
      return NextResponse.json(result);
    }

    return NextResponse.redirect(new URL(`/vendor/profile?updated=${result.id}`, request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}
