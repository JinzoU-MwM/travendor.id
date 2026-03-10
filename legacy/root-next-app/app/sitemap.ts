import type { MetadataRoute } from "next";
import { getPublicVendorIds } from "../lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://travendor.id";
  const routes = ["", "/vendors", "/dashboard", "/sign-in", "/access", "/onboarding/buyer", "/onboarding/vendor"].map((pathname) => ({
    url: `${base}${pathname}`,
    lastModified: new Date(),
  }));

  const vendorRoutes = (await getPublicVendorIds()).map((vendor) => ({
    url: `${base}/vendors/${vendor.slug}`,
    lastModified: new Date(),
  }));

  return [...routes, ...vendorRoutes];
}

