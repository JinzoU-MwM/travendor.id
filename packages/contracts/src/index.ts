import { z } from 'zod';

export const appRoleSchema = z.enum(['BUYER', 'VENDOR', 'ADMIN']);
export type AppRole = z.infer<typeof appRoleSchema>;

export type ViewerIdentity = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
};

export type ViewerOrganization = {
  id: string;
  name: string;
  slug: string;
};

export type ViewerContext = {
  workosEnabled: boolean;
  isAuthenticated: boolean;
  signInUrl: string | null;
  user: ViewerIdentity | null;
  organization: ViewerOrganization | null;
  role: AppRole | null;
  permissions: string[];
  activeWorkspace: string | null;
};

export type PublicCategoryRecord = {
  slug: string;
  name: string;
  marker: string;
  description: string;
  spotlight: string;
};

export type ContentEntryRecord = {
  id: string;
  key: string;
  title: string;
  summary?: string | null;
  body?: unknown;
  status: string;
  createdAt?: string;
  updatedAt?: string;
};

export type PublicContentRecord = {
  title: string;
  summary?: string;
};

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

export type PublicVendorListItem = {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  city: string;
  province: string;
  verified: boolean;
  premium: boolean;
  rating: number;
  reviewCount: number;
  // Display text for response time (e.g., "Usually replies in 2 hours")
  responseTime: string | null;
  // Average response time in hours (for calculations and sorting)
  avgResponseHours: number | null;
  startingPrice: number | null;
  capacity: string | null;
  summary: string;
};

export type PublicVendorDetail = PublicVendorListItem & {
  description: string;
  highlights: string[];
  services: string[];
  gallery: GalleryItem[];
  reviews: PublicReview[];
  whatsappAvailable: boolean;
};

export type VendorSearchInput = {
  q?: string;
  category?: string;
  city?: string;
  verified?: boolean;
  page?: number;
  pageSize?: number;
  priceMax?: number;
  ratingMin?: number;
};

export type VendorSearchResult = {
  items: PublicVendorListItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  cityOptions: string[];
};

export type FavoriteVendorRecord = {
  id: string;
  slug: string;
  name: string;
  categoryName: string;
  city: string;
  province: string;
  rating: number;
  reviewCount: number;
  startingPrice: number | null;
  summary: string;
  verified: boolean;
};

export type ReviewHistoryRecord = {
  id: string;
  vendorId: string;
  vendorName: string;
  inquiryId?: string | null;
  inquirySubject?: string | null;
  rating: number;
  comment: string;
  status: string;
  createdAt: string;
};

export type ReviewOpportunityRecord = {
  inquiryId: string;
  vendorId: string;
  vendorName: string;
  subject: string;
  lastActivityAt: string;
};

export type BuyerReviewCollection = {
  history: ReviewHistoryRecord[];
  opportunities: ReviewOpportunityRecord[];
};

export type InquirySummary = {
  id: string;
  subject: string;
  status: string;
  vendorName: string;
  buyerOrganizationName: string;
  updatedAt: string;
  lastMessage: string;
};

export type InquiryMessageRecord = {
  id: string;
  authorId: string;
  authorRole: string;
  body: string;
  createdAt: string;
  author: {
    id: string;
    email: string;
  };
};

export type InquiryHandoffRecord = {
  id: string;
  channel: string;
  status: string;
  destination: string;
  requestedAt: string;
  deliveredAt?: string | null;
  failureReason?: string | null;
};

export type InquiryThreadRecord = {
  id: string;
  subject: string;
  requirements: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
  vendor: {
    id: string;
    slug: string;
    name: string;
    organizationId: string;
  };
  buyerOrganization: {
    id: string;
    name: string;
  };
  requester: {
    id: string;
    email: string;
  };
  messages: InquiryMessageRecord[];
  handoffs: InquiryHandoffRecord[];
};

export type BuyerWorkspaceOverview = {
  metrics: {
    activeInquiries: number;
    favorites: number;
    pendingReviews: number;
    responseCoverage: string;
  };
  recentInquiries: Array<{
    id: string;
    subject: string;
    vendorName: string;
    status: string;
    updatedAt: string;
  }>;
  favorites: FavoriteVendorRecord[];
  reviewOpportunities: ReviewOpportunityRecord[];
};

export type VendorWorkspaceOverview = {
  vendor: {
    id: string;
    slug: string;
    name: string;
    categorySlug: string;
    categoryName: string;
    city: string;
    province: string;
    whatsappNumber?: string | null;
    verified: boolean;
    premium: boolean;
    rating: number;
    reviewCount: number;
    // Display text for response time (e.g., "Usually replies in 2 hours")
    responseTime?: string | null;
    // Average response time in hours (for calculations and sorting)
    avgResponseHours?: number | null;
    startingPrice?: number | null;
    capacity?: string | null;
    status: string;
    publishedAt?: string | null;
    profile?: {
      summary: string;
      description: string;
      highlights: string[];
      services: string[];
      gallery: GalleryItem[];
    } | null;
  };
  metrics: {
    openInquiries: number;
    publishedScore: string;
    reviewScore: string;
    responseTime: string;
  };
  recentInquiries: Array<{
    id: string;
    subject: string;
    status: string;
    buyerOrganizationName: string;
    updatedAt: string;
  }>;
  verification?: {
    id: string;
    status: string;
    submittedAt: string;
    decidedAt?: string | null;
    notes?: string | null;
    rejectionReason?: string | null;
  } | null;
};

export type VerificationQueueItem = {
  id: string;
  status: string;
  submittedAt: string;
  vendor: {
    id: string;
    name: string;
    slug: string;
    categoryName: string;
    city: string;
    province: string;
  };
};

export type AuditLogRecord = {
  id: string;
  actorId?: string | null;
  organizationId?: string | null;
  targetType: string;
  targetId: string;
  action: string;
  metadata?: unknown;
  createdAt: string;
};

export type AdminCategoryRecord = {
  id: string;
  slug: string;
  name: string;
  icon?: string | null;
  description?: string | null;
  sortOrder: number;
  isActive: boolean;
  vendorCount: number;
};

export type ReviewQueueRecord = {
  id: string;
  authorName: string;
  comment: string;
  createdAt: string;
  vendor: {
    id: string;
    name: string;
  };
};

export type AdminWorkspaceOverview = {
  totals: {
    publishedVendors: number;
    draftVendors: number;
    openInquiries: number;
    pendingReviews: number;
  };
  pendingVerifications: VerificationQueueItem[];
  recentAuditLogs: AuditLogRecord[];
  reviewQueue: ReviewQueueRecord[];
};

export type ErrorEnvelope = {
  code: string;
  message: string;
  details?: unknown;
  requestId?: string;
};
