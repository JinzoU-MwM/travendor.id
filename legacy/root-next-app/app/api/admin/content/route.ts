import { NextResponse } from "next/server";
import { createContentEntry } from "../../../../lib/content";
import { getViewerContext } from "../../../../lib/auth";
import { assertTrustedOrigin } from "../../../../lib/csrf";
import { readRequestPayload, prefersJson } from "../../../../lib/http";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Forbidden" ? 403 : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.redirect(new URL(`/admin/content?error=${encodeURIComponent(message)}`, request.url), 303);
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext("/admin/content");
    const payload = await readRequestPayload(request);
    const result = await createContentEntry(viewer, payload);

    if (prefersJson(request)) {
      return NextResponse.json(result, { status: 201 });
    }

    return NextResponse.redirect(new URL("/admin/content?content=created", request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}
