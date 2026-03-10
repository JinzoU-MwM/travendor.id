import { NextResponse } from "next/server";
import { listPublishedVendors } from "../../../lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = await listPublishedVendors({
    q: searchParams.get("q") ?? "",
    category: searchParams.get("category") ?? "",
    city: searchParams.get("city") ?? "",
    verified: searchParams.get("verified") === "true",
    page: Number(searchParams.get("page") ?? "1"),
    pageSize: Number(searchParams.get("pageSize") ?? "6"),
    priceMax: Number(searchParams.get("priceMax") ?? "0") || undefined,
    ratingMin: Number(searchParams.get("ratingMin") ?? "0") || undefined,
  });

  return NextResponse.json(result);
}

