import { NextResponse } from "next/server";
import { getViewerContext } from "../../../lib/auth";
import { assertTrustedOrigin } from "../../../lib/csrf";
import { listFavoriteVendors, mutateFavorite } from "../../../lib/favorites";
import { readRequestPayload, prefersJson } from "../../../lib/http";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Authentication required" ? 401 : message === "Forbidden" ? 403 : message === "Vendor not found" ? 404 : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  const destination = new URL(request.headers.get("referer") ?? "/buyer/favorites", request.url);
  destination.searchParams.set("error", message);
  return NextResponse.redirect(destination, 303);
}

export async function GET(request: Request) {
  try {
    const viewer = await getViewerContext("/buyer/favorites");
    if (!viewer.isAuthenticated || !viewer.user) {
      throw new Error("Authentication required");
    }

    const items = await listFavoriteVendors(viewer);
    return NextResponse.json({ items });
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext("/buyer/favorites");
    const payload = await readRequestPayload(request);
    const result = await mutateFavorite(viewer, payload);

    if (prefersJson(request)) {
      return NextResponse.json(result, { status: 200 });
    }

    return NextResponse.redirect(new URL(request.headers.get("referer") ?? "/buyer/favorites", request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

