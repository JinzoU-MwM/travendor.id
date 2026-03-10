import { NextResponse } from "next/server";
import { getViewerContext } from "../../../lib/auth";
import { assertTrustedOrigin } from "../../../lib/csrf";
import { readRequestPayload, prefersJson } from "../../../lib/http";
import { createBuyerReview, listBuyerReviews } from "../../../lib/reviews";

function buildErrorResponse(request: Request, error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  const status =
    message === "Authentication required"
      ? 401
      : message === "Database is not configured"
        ? 503
        : message === "Review already submitted"
          ? 409
          : message === "Review eligibility not found" || message === "Forbidden"
            ? 403
            : 400;

  if (prefersJson(request)) {
    return NextResponse.json({ error: message }, { status });
  }

  const destination = new URL(request.headers.get("referer") ?? "/buyer/reviews", request.url);
  destination.searchParams.set("error", message);
  return NextResponse.redirect(destination, 303);
}

export async function GET(request: Request) {
  try {
    const viewer = await getViewerContext("/buyer/reviews");
    if (!viewer.isAuthenticated || !viewer.user) {
      throw new Error("Authentication required");
    }

    const result = await listBuyerReviews(viewer);
    return NextResponse.json(result);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const viewer = await getViewerContext("/buyer/reviews");
    const payload = await readRequestPayload(request);
    const review = await createBuyerReview(viewer, payload);

    if (prefersJson(request)) {
      return NextResponse.json(review, { status: 201 });
    }

    return NextResponse.redirect(new URL("/buyer/reviews?review=submitted", request.url), 303);
  } catch (error) {
    return buildErrorResponse(request, error);
  }
}

