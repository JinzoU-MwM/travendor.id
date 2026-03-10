import { NextResponse } from "next/server";
import { createCategory, listAdminCategories } from "../../../../lib/categories";
import { getViewerContext } from "../../../../lib/auth";
import { assertTrustedOrigin } from "../../../../lib/csrf";
import { readRequestPayload, prefersJson } from "../../../../lib/http";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Forbidden" ? 403 : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.redirect(new URL(`/admin/categories?error=${encodeURIComponent(message)}`, request.url), 303);
}

export async function GET(request: Request) {
  try {
    const viewer = await getViewerContext("/admin/categories");
    if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
      throw new Error("Forbidden");
    }

    const items = await listAdminCategories();
    return NextResponse.json({ items });
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext("/admin/categories");
    const payload = await readRequestPayload(request);
    const result = await createCategory(viewer, payload);

    if (prefersJson(request)) {
      return NextResponse.json(result, { status: 201 });
    }

    return NextResponse.redirect(new URL("/admin/categories?category=created", request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}
