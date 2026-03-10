import demoVendorData from "./demo-vendors.json";

export type GalleryItem = {
  label: string;
  tone: string;
};

export type PublicReview = {
  author: string;
  company: string;
  rating: number;
  comment: string;
};

export type DemoVendorRecord = {
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  city: string;
  province: string;
  whatsappNumber: string;
  verified: boolean;
  premium: boolean;
  rating: number;
  reviewCount: number;
  responseTime: string;
  startingPrice: number;
  capacity: string;
  summary: string;
  description: string;
  highlights: string[];
  services: string[];
  gallery: GalleryItem[];
  reviews: PublicReview[];
};

export const demoVendors = demoVendorData as DemoVendorRecord[];
