import { NextResponse } from "next/server";
import { getViewerContext } from "../../../../../lib/auth";
import { updateCategory } from "../../../../../lib/categories";
import { assertTrustedOrigin } from "../../../../../lib/csrf";
import { readRequestPayload, prefersJson } from "../../../../../lib/http";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status = message === "Forbidden" ? 403 : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.redirect(new URL(`/admin/categories?error=${encodeURIComponent(message)}`, request.url), 303);
}

async function handleWrite(request: Request, id: string) {
  assertTrustedOrigin(request);
  const viewer = await getViewerContext("/admin/categories");
  const payload = await readRequestPayload(request);
  const result = await updateCategory(viewer, id, payload);

  if (prefersJson(request)) {
    return NextResponse.json(result);
  }

  return NextResponse.redirect(new URL("/admin/categories?category=updated", request.url), 303);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    return await handleWrite(request, id);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    return await handleWrite(request, id);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}
