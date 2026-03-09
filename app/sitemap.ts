import type { MetadataRoute } from "next";
import { vendors } from "./data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://travendor.id";
  const routes = ["", "/vendors", "/dashboard"].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  const vendorRoutes = vendors.map((vendor) => ({
    url: `${base}/vendors/${vendor.slug}`,
    lastModified: new Date(),
  }));

  return [...routes, ...vendorRoutes];
}
