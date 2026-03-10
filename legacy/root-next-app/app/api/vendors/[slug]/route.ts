import { NextResponse } from "next/server";
import { getPublishedVendorBySlug, getRelatedPublishedVendors } from "../../../../lib/catalog";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vendor = await getPublishedVendorBySlug(slug);

  if (!vendor) {
    return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
  }

  const related = await getRelatedPublishedVendors(slug, vendor.categorySlug);
  return NextResponse.json({ vendor, related });
}
