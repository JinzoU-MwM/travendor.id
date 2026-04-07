# Progressive Conversion Funnel Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Improve buyer engagement across the conversion funnel through targeted UX improvements at each stage: browse→inquiry, vendor response, and quote→deal.

**Architecture:** Incremental improvements to existing Next.js + NestJS + Prisma stack with new components, API endpoints, and database schema changes.

**Tech Stack:** Next.js 15, React 19, NestJS 11, Prisma, PostgreSQL, Socket.io, TypeScript

---

## Phase 1: Database Schema Updates (Week 1)

### Task 1: Add Draft Inquiry Fields

**Files:**
- Modify: `apps/api/prisma/schema.prisma`
- Test: `apps/api/prisma/__tests__/schema.test.ts`

**Step 1: Update Inquiry model**

```prisma
// In apps/api/prisma/schema.prisma, update Inquiry model
model Inquiry {
  id                  String        @id @default(cuid())
  buyerOrganizationId String
  vendorId            String
  requesterId         String
  subject             String
  requirements        String
  status              InquiryStatus @default(NEW)
  isDraft             Boolean       @default(false)
  draftMetadata       Json?
  lastSavedAt         DateTime      @default(now())
  lastMessageAt       DateTime      @default(now())
  createdAt           DateTime      @default(now())
  updatedAt           DateTime      @updatedAt

  buyerOrganization   Organization  @relation("BuyerOrganizationInquiries", fields: [buyerOrganizationId], references: [id], onDelete: Cascade)
  vendor              Vendor        @relation("VendorInquiries", fields: [vendorId], references: [id], onDelete: Cascade)
  requester           User          @relation("InquiryRequester", fields: [requesterId], references: [id], onDelete: Cascade)
  messages            InquiryMessage[]
  chatMessages        Message[]
  handoffs            ContactHandoff[]
  reviews             Review[]

  @@index([buyerOrganizationId, status])
  @@index([vendorId, status, lastMessageAt])
  @@index([requesterId, isDraft])
}
```

**Step 2: Create migration**

Run: `cd apps/api && pnpm prisma migrate dev --name add_draft_inquiry_fields`
Expected: New migration created in `prisma/migrations`

**Step 3: Generate Prisma client**

Run: `cd apps/api && pnpm prisma generate`
Expected: Prisma client regenerated with new fields

**Step 4: Commit**

```bash
git add apps/api/prisma/schema.prisma apps/api/prisma/migrations
git commit -m "feat(inquiry): add draft inquiry support with metadata and timestamps"
```

---

### Task 2: Add Vendor Response Metrics

**Files:**
- Modify: `apps/api/prisma/schema.prisma`

**Step 1: Add fields to Vendor model**

```prisma
// In apps/api/prisma/schema.prisma, update Vendor model
model Vendor {
  id                String             @id @default(cuid())
  organizationId    String
  slug              String             @unique
  name              String
  categorySlug      String
  categoryName      String
  city              String
  province          String
  whatsappNumber    String?
  verified          Boolean            @default(false)
  premium           Boolean            @default(false)
  rating            Float              @default(0)
  reviewCount       Int                @default(0)
  responseTime      String?
  responseRate      Float              @default(0)
  avgResponseHours  Float?
  isOnline          Boolean            @default(false)
  lastOnlineAt      DateTime?
  startingPrice     Int?
  capacity          String?
  status            VendorStatus       @default(DRAFT)
  publishedAt       DateTime?
  createdAt         DateTime           @default(now())
  updatedAt         DateTime           @updatedAt

  organization      Organization       @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  profile           VendorProfile?
  verificationCases VerificationCase[]
  reviews           Review[]
  inquiries         Inquiry[]          @relation("VendorInquiries")
  favorites         Favorite[]

  @@index([status, verified, premium])
  @@index([categorySlug, city])
  @@index([responseRate])
}
```

**Step 2: Create migration**

Run: `cd apps/api && pnpm prisma migrate dev --name add_vendor_response_metrics`
Expected: New migration created

**Step 3: Generate Prisma client**

Run: `cd apps/api && pnpm prisma generate`
Expected: Prisma client updated

**Step 4: Commit**

```bash
git add apps/api/prisma/schema.prisma apps/api/prisma/migrations
git commit -m "feat(vendor): add response metrics and online status tracking"
```

---

### Task 3: Add Recommendation and Interaction Tables

**Files:**
- Modify: `apps/api/prisma/schema.prisma`

**Step 1: Add new models**

```prisma
// Add to apps/api/prisma/schema.prisma at the end
model UserInteraction {
  id          String   @id @default(cuid())
  userId      String
  type        String   // view, inquiry, favorite, deal
  targetType  String   // vendor, inquiry
  targetId    String
  metadata    Json?
  createdAt   DateTime @default(now())

  @@index([userId, createdAt])
  @@index([targetType, targetId])
}

model Recommendation {
  id          String   @id @default(cuid())
  userId      String
  vendorId    String
  reason      String
  confidence  Float
  clicked     Boolean  @default(false)
  converted   Boolean  @default(false)
  createdAt   DateTime @default(now())

  @@index([userId, clicked])
  @@index([userId, createdAt])
}
```

**Step 2: Create migration**

Run: `cd apps/api && pnpm prisma migrate dev --name add_interactions_and_recommendations`
Expected: New migration created

**Step 3: Generate Prisma client**

Run: `cd apps/api && pnpm prisma generate`
Expected: Prisma client updated

**Step 4: Commit**

```bash
git add apps/api/prisma/schema.prisma apps/api/prisma/migrations
git commit -m "feat: add user interactions and recommendations tracking"
```

---

## Phase 2: Backend API Enhancements (Week 2-3)

### Task 4: Draft Inquiry Endpoints

**Files:**
- Create: `apps/api/src/services/draft-inquiry.service.ts`
- Modify: `apps/api/src/controllers/inquiries.controller.ts`
- Test: `apps/api/src/__tests__/services/draft-inquiry.service.test.ts`

**Step 1: Write draft inquiry service tests**

```typescript
// apps/api/src/__tests__/services/draft-inquiry.service.test.ts
import { DraftInquiryService } from '../../services/draft-inquiry.service';

describe('DraftInquiryService', () => {
  let service: DraftInquiryService;

  beforeEach(() => {
    service = new DraftInquiryService();
  });

  describe('saveDraft', () => {
    it('should create a new draft inquiry', async () => {
      const draftData = {
        buyerOrganizationId: 'org-1',
        vendorId: 'vendor-1',
        requesterId: 'user-1',
        subject: 'Test Draft',
        requirements: 'Test requirements'
      };

      const result = await service.saveDraft(draftData);

      expect(result.isDraft).toBe(true);
      expect(result.subject).toBe(draftData.subject);
      expect(result.draftMetadata).toBeDefined();
    });

    it('should update existing draft', async () => {
      const existingDraft = { id: 'draft-1', /* ... */ };
      // Test update logic
    });
  });

  describe('getUserDrafts', () => {
    it('should return only draft inquiries for user', async () => {
      const drafts = await service.getUserDrafts('user-1');

      expect(drafts.every(d => d.isDraft)).toBe(true);
    });
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `cd apps/api && pnpm test draft-inquiry.service.test`
Expected: FAIL - service doesn't exist yet

**Step 3: Implement draft inquiry service**

```typescript
// apps/api/src/services/draft-inquiry.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DraftInquiryService {
  constructor(private prisma: PrismaService) {}

  async saveDraft(data: {
    buyerOrganizationId: string;
    vendorId: string;
    requesterId: string;
    subject: string;
    requirements: string;
    draftMetadata?: any;
  }) {
    // Check for existing draft
    const existingDraft = await this.prisma.inquiry.findFirst({
      where: {
        requesterId: data.requesterId,
        vendorId: data.vendorId,
        isDraft: true
      }
    });

    const draftData = {
      ...data,
      isDraft: true,
      lastSavedAt: new Date(),
      draftMetadata: {
        ...data.draftMetadata,
        savedAt: new Date().toISOString()
      }
    };

    if (existingDraft) {
      return this.prisma.inquiry.update({
        where: { id: existingDraft.id },
        data: draftData
      });
    }

    return this.prisma.inquiry.create({
      data: draftData
    });
  }

  async getUserDrafts(requesterId: string) {
    return this.prisma.inquiry.findMany({
      where: {
        requesterId,
        isDraft: true
      },
      include: {
        vendor: {
          select: {
            name: true,
            slug: true,
            categorySlug: true
          }
        }
      },
      orderBy: {
        lastSavedAt: 'desc'
      }
    });
  }

  async publishDraft(inquiryId: string) {
    const draft = await this.prisma.inquiry.findUnique({
      where: { id: inquiryId }
    });

    if (!draft || !draft.isDraft) {
      throw new NotFoundException('Draft not found');
    }

    return this.prisma.inquiry.update({
      where: { id: inquiryId },
      data: {
        isDraft: false,
        status: 'NEW'
      }
    });
  }
}
```

**Step 4: Run tests to verify they pass**

Run: `cd apps/api && pnpm test draft-inquiry.service.test`
Expected: PASS

**Step 5: Add controller endpoints**

```typescript
// In apps/api/src/controllers/inquiries.controller.ts, add:
@Post('draft')
async saveDraft(@Body() draftData: SaveDraftDto) {
  return this.draftInquiryService.saveDraft(draftData);
}

@Get('drafts')
async getUserDrafts(@Request() req) {
  return this.draftInquiryService.getUserDrafts(req.user.id);
}

@Post(':id/publish')
async publishDraft(@Param('id') id: string) {
  return this.draftInquiryService.publishDraft(id);
}
```

**Step 6: Commit**

```bash
git add apps/api/src/services/draft-inquiry.service.ts
git add apps/api/src/controllers/inquiries.controller.ts
git add apps/api/src/__tests__/services/draft-inquiry.service.test.ts
git commit -m "feat(inquiry): add draft inquiry save and publish endpoints"
```

---

### Task 5: Vendor Reminder System

**Files:**
- Create: `apps/api/src/services/vendor-reminder.service.ts`
- Create: `apps/api/src/jobs/vendor-reminder.job.ts`
- Test: `apps/api/src/__tests__/services/vendor-reminder.service.test.ts`

**Step 1: Write reminder service tests**

```typescript
// apps/api/src/__tests__/services/vendor-reminder.service.test.ts
import { VendorReminderService } from '../../services/vendor-reminder.service';

describe('VendorReminderService', () => {
  it('should send reminder for unresponded inquiry', async () => {
    // Test reminder logic
  });

  it('should not remind if already responded', async () => {
    // Test no reminder when responded
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `cd apps/api && pnpm test vendor-reminder.service.test`
Expected: FAIL

**Step 3: Implement reminder service**

```typescript
// apps/api/src/services/vendor-reminder.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from './notification.service';

@Injectable()
export class VendorReminderService {
  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService
  ) {}

  async checkUnrespondedInquiries() {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);

    // 2-hour gentle reminder
    const gentleReminders = await this.prisma.inquiry.findMany({
      where: {
        status: 'NEW',
        createdAt: { lte: twoHoursAgo },
        messages: { none: {} }
      },
      include: {
        vendor: { include: { organization: { include: { memberships: true } } } }
      }
    });

    for (const inquiry of gentleReminders) {
      await this.sendGentleReminder(inquiry);
    }

    // 6-hour escalation
    const escalatedReminders = await this.prisma.inquiry.findMany({
      where: {
        status: 'NEW',
        createdAt: { lte: sixHoursAgo },
        messages: { none: {} }
      }
    });

    for (const inquiry of escalatedReminders) {
      await this.sendEscalatedReminder(inquiry);
    }
  }

  private async sendGentleReminder(inquiry: any) {
    const vendorUser = inquiry.vendor.organization.memberships[0]?.user;
    if (!vendorUser) return;

    await this.notificationService.create({
      userId: vendorUser.id,
      type: 'inquiry_reminder_gentle',
      title: 'New inquiry waiting',
      message: `You have a new inquiry from ${inquiry.buyerOrganization.name}`,
      data: { inquiryId: inquiry.id }
    });
  }

  private async sendEscalatedReminder(inquiry: any) {
    // Similar escalation logic
  }
}
```

**Step 4: Create scheduled job**

```typescript
// apps/api/src/jobs/vendor-reminder.job.ts
import { Cron, CronExpression } from '@nestjs/schedule';
import { VendorReminderService } from '../services/vendor-reminder.service';

export class VendorReminderJob {
  constructor(private reminderService: VendorReminderService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleUnrespondedInquiries() {
    await this.reminderService.checkUnrespondedInquiries();
  }
}
```

**Step 5: Run tests**

Run: `cd apps/api && pnpm test vendor-reminder.service.test`
Expected: PASS

**Step 6: Commit**

```bash
git add apps/api/src/services/vendor-reminder.service.ts
git add apps/api/src/jobs/vendor-reminder.job.ts
git add apps/api/src/__tests__/services/vendor-reminder.service.test.ts
git commit -m "feat(inquiry): add vendor reminder system with escalation"
```

---

### Task 6: Vendor Response Metrics Calculation

**Files:**
- Create: `apps/api/src/services/vendor-metrics.service.ts`
- Test: `apps/api/src/__tests__/services/vendor-metrics.service.test.ts`

**Step 1: Write metrics service tests**

```typescript
// apps/api/src/__tests__/services/vendor-metrics.service.test.ts
import { VendorMetricsService } from '../../services/vendor-metrics.service';

describe('VendorMetricsService', () => {
  it('should calculate response rate correctly', async () => {
    // Test response rate calculation
  });

  it('should calculate average response time', async () => {
    // Test response time calculation
  });
});
```

**Step 2: Run tests**

Run: `cd apps/api && pnpm test vendor-metrics.service.test`
Expected: FAIL

**Step 3: Implement metrics service**

```typescript
// apps/api/src/services/vendor-metrics.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VendorMetricsService {
  constructor(private prisma: PrismaService) {}

  async calculateResponseRate(vendorId: string): Promise<number> {
    const totalInquiries = await this.prisma.inquiry.count({
      where: { vendorId }
    });

    const respondedInquiries = await this.prisma.inquiry.count({
      where: {
        vendorId,
        messages: { some: {} }
      }
    });

    return totalInquiries > 0 ? (respondedInquiries / totalInquiries) * 100 : 0;
  }

  async calculateAvgResponseTime(vendorId: string): Promise<number> {
    const inquiries = await this.prisma.inquiry.findMany({
      where: {
        vendorId,
        messages: { some: {} }
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 1
        }
      }
    });

    if (inquiries.length === 0) return 0;

    const totalHours = inquiries.reduce((sum, inquiry) => {
      const firstMessage = inquiry.messages[0];
      const hours = (firstMessage.createdAt.getTime() - inquiry.createdAt.getTime()) / (1000 * 60 * 60);
      return sum + hours;
    }, 0);

    return totalHours / inquiries.length;
  }

  async updateVendorMetrics(vendorId: string) {
    const [responseRate, avgResponseHours] = await Promise.all([
      this.calculateResponseRate(vendorId),
      this.calculateAvgResponseTime(vendorId)
    ]);

    await this.prisma.vendor.update({
      where: { id: vendorId },
      data: {
        responseRate,
        avgResponseHours
      }
    });
  }
}
```

**Step 4: Run tests**

Run: `cd apps/api && pnpm test vendor-metrics.service.test`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/api/src/services/vendor-metrics.service.ts
git add apps/api/src/__tests__/services/vendor-metrics.service.test.ts
git commit -m "feat(vendor): add response metrics calculation service"
```

---

### Task 7: Recommendation Engine

**Files:**
- Create: `apps/api/src/services/recommendation.service.ts`
- Modify: `apps/api/src/controllers/recommendations.controller.ts`
- Test: `apps/api/src/__tests__/services/recommendation.service.test.ts`

**Step 1: Write recommendation tests**

```typescript
// apps/api/src/__tests__/services/recommendation.service.test.ts
import { RecommendationService } from '../../services/recommendation.service';

describe('RecommendationService', () => {
  it('should recommend vendors based on past inquiries', async () => {
    // Test recommendation logic
  });

  it('should track recommendation clicks', async () => {
    // Test click tracking
  });
});
```

**Step 2: Run tests**

Run: `cd apps/api && pnpm test recommendation.service.test`
Expected: FAIL

**Step 3: Implement recommendation service**

```typescript
// apps/api/src/services/recommendation.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecommendationService {
  constructor(private prisma: PrismaService) {}

  async getRecommendations(userId: string, limit = 5) {
    // Get user's past inquiries
    const pastInquiries = await this.prisma.inquiry.findMany({
      where: { requesterId: userId },
      include: { vendor: true },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    // Extract categories and locations
    const categories = [...new Set(pastInquiries.map(i => i.vendor.categorySlug))];
    const locations = [...new Set(pastInquiries.map(i => i.vendor.city))];

    // Find similar vendors
    const recommendedVendors = await this.prisma.vendor.findMany({
      where: {
        status: 'PUBLISHED',
 verified: true,
        OR: [
          { categorySlug: { in: categories } },
          { city: { in: locations } }
        ],
        NOT: {
          inquiries: {
            some: { requesterId: userId }
          }
        }
      },
      take: limit,
      include: {
        organization: {
          select: { name: true }
        }
      }
    });

    // Create recommendation records
    const recommendations = [];
    for (const vendor of recommendedVendors) {
      const reason = this.determineReason(vendor, categories, locations);

      const rec = await this.prisma.recommendation.create({
        data: {
          userId,
          vendorId: vendor.id,
          reason,
          confidence: this.calculateConfidence(vendor, pastInquiries)
        }
      });

      recommendations.push({ ...rec, vendor });
    }

    return recommendations;
  }

  private determineReason(vendor: any, categories: string[], locations: string[]): string {
    if (categories.includes(vendor.categorySlug)) {
      return `Based on your interest in ${vendor.categoryName}`;
    }
    if (locations.includes(vendor.city)) {
      return `Popular in ${vendor.city}`;
    }
    return 'Recommended for you';
  }

  private calculateConfidence(vendor: any, pastInquiries: any[]): number {
    // Simple confidence calculation
    const matchingCategory = pastInquiries.some(i => i.vendor.categorySlug === vendor.categorySlug);
    const matchingLocation = pastInquiries.some(i => i.vendor.city === vendor.city);

    if (matchingCategory && matchingLocation) return 0.9;
    if (matchingCategory) return 0.7;
    if (matchingLocation) return 0.5;
    return 0.3;
  }

  async trackClick(recommendationId: string) {
    return this.prisma.recommendation.update({
      where: { id: recommendationId },
      data: { clicked: true }
    });
  }
}
```

**Step 4: Create controller**

```typescript
// apps/api/src/controllers/recommendations.controller.ts
import { Controller, Get, Post, Param, Request } from '@nestjs/common';
import { RecommendationService } from '../services/recommendation.service';

@Controller('recommendations')
export class RecommendationsController {
  constructor(private recommendationService: RecommendationService) {}

  @Get()
  async getRecommendations(@Request() req) {
    return this.recommendationService.getRecommendations(req.user.id);
  }

  @Post(':id/click')
  async trackClick(@Param('id') id: string) {
    return this.recommendationService.trackClick(id);
  }
}
```

**Step 5: Run tests**

Run: `cd apps/api && pnpm test recommendation.service.test`
Expected: PASS

**Step 6: Commit**

```bash
git add apps/api/src/services/recommendation.service.ts
git add apps/api/src/controllers/recommendations.controller.ts
git add apps/api/src/__tests__/services/recommendation.service.test.ts
git commit -m "feat(recommendations): add vendor recommendation engine"
```

---

## Phase 3: Frontend Components (Week 4-6)

### Task 8: Quick Inquiry Modal Component

**Files:**
- Create: `apps/web/components/inquiry/QuickInquiryModal.tsx`
- Create: `apps/web/components/inquiry/QuickInquiryModal.test.tsx`
- Modify: `apps/web/components/inquiry/InquiryForm.tsx`

**Step 1: Write component tests**

```typescript
// apps/web/components/inquiry/QuickInquiryModal.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { QuickInquiryModal } from './QuickInquiryModal';

describe('QuickInquiryModal', () => {
  it('should render modal with vendor info', () => {
    render(<QuickInquiryModal vendor={{ id: '1', name: 'Test Vendor' }} />);
    expect(screen.getByText('Request Quote')).toBeInTheDocument();
  });

  it('should save draft on close', async () => {
    const onSaveDraft = jest.fn();
    render(<QuickInquiryModal vendor={{ id: '1', name: 'Test Vendor' }} onSaveDraft={onSaveDraft} />);

    fireEvent.change(screen.getByLabelText('Notes'), { target: { value: 'Test notes' } });
    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onSaveDraft).toHaveBeenCalled();
  });
});
```

**Step 2: Run tests**

Run: `cd apps/web && pnpm test QuickInquiryModal.test`
Expected: FAIL

**Step 3: Implement component**

```typescript
// apps/web/components/inquiry/QuickInquiryModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface QuickInquiryModalProps {
  vendor: {
    id: string;
    name: string;
    slug: string;
  };
  onClose: () => void;
  onSaveDraft?: () => void;
}

export function QuickInquiryModal({ vendor, onClose, onSaveDraft }: QuickInquiryModalProps) {
  const [formData, setFormData] = useState({
    travelDate: '',
    pax: '',
    budget: '',
    notes: ''
  });
  const [multiVendor, setMultiVendor] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Auto-save draft every 30 seconds
    const interval = setInterval(() => {
      if (Object.values(formData).some(v => v)) {
        handleSaveDraft();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [formData]);

  const handleSaveDraft = async () => {
    setIsSaving(true);
    try {
      await fetch('/api/inquiries/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorId: vendor.id,
          ...formData
        })
      });
      onSaveDraft?.();
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async () => {
    // Submit inquiry logic
    await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vendorIds: multiVendor ? [vendor.id, /* similar vendors */] : [vendor.id],
        ...formData
      })
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl font-bold">Request Quote</h2>
              <p className="text-gray-600">{vendor.name}</p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Travel Date *</label>
              <input
                type="date"
                value={formData.travelDate}
                onChange={e => setFormData({ ...formData, travelDate: e.target.value })}
                className="w-full border rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Number of Pax *</label>
              <input
                type="number"
                value={formData.pax}
                onChange={e => setFormData({ ...formData, pax: e.target.value })}
                className="w-full border rounded-lg p-2"
                placeholder="e.g., 20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Budget (optional)</label>
              <input
                type="number"
                value={formData.budget}
                onChange={e => setFormData({ ...formData, budget: e.target.value })}
                className="w-full border rounded-lg p-2"
                placeholder="IDR"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="w-full border rounded-lg p-2"
                rows={3}
                placeholder="Describe your trip requirements..."
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={multiVendor}
                onChange={e => setMultiVendor(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm">Send to 2-3 similar vendors</span>
            </label>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSubmit}
              disabled={!formData.travelDate || !formData.pax}
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Send Inquiry
            </button>
            <button
              onClick={handleSaveDraft}
              disabled={isSaving}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <Save size={16} />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
```

**Step 4: Run tests**

Run: `cd apps/web && pnpm test QuickInquiryModal.test`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/components/inquiry/QuickInquiryModal.tsx
git add apps/web/components/inquiry/QuickInquiryModal.test.tsx
git commit -m "feat(inquiry): add quick inquiry modal component with auto-save"
```

---

### Task 9: Draft Inquiries List Component

**Files:**
- Create: `apps/web/components/inquiry/DraftInquiriesList.tsx`
- Create: `apps/web/components/inquiry/DraftInquiriesList.test.tsx`

**Step 1: Write component tests**

```typescript
// apps/web/components/inquiry/DraftInquiriesList.test.tsx
import { render, screen } from '@testing-library/react';
import { DraftInquiriesList } from './DraftInquiriesList';

describe('DraftInquiriesList', () => {
  it('should display list of draft inquiries', () => {
    const drafts = [
      { id: '1', vendor: { name: 'Vendor 1' }, subject: 'Test', lastSavedAt: new Date() }
    ];

    render(<DraftInquiriesList drafts={drafts} />);
    expect(screen.getByText('Vendor 1')).toBeInTheDocument();
  });

  it('should show empty state when no drafts', () => {
    render(<DraftInquiriesList drafts={[]} />);
    expect(screen.getByText(/no drafts/i)).toBeInTheDocument();
  });
});
```

**Step 2: Run tests**

Run: `cd apps/web && pnpm test DraftInquiriesList.test`
Expected: FAIL

**Step 3: Implement component**

```typescript
// apps/web/components/inquiry/DraftInquiriesList.tsx
'use client';

import { useState, useEffect } from 'react';
import { Clock, Edit, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface Draft {
  id: string;
  vendor: {
    name: string;
    slug: string;
  };
  subject: string;
  lastSavedAt: Date;
}

export function DraftInquiriesList() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrafts();
  }, []);

  const fetchDrafts = async () => {
    try {
      const res = await fetch('/api/inquiries/drafts');
      const data = await res.json();
      setDrafts(data);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/inquiries/drafts/${id}`, { method: 'DELETE' });
    setDrafts(drafts.filter(d => d.id !== id));
  };

  if (loading) return <div>Loading...</div>;

  if (drafts.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No draft inquiries</p>
        <p className="text-sm mt-2">Your drafts will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900">Your Drafts</h3>
      {drafts.map((draft, i) => (
        <motion.div
          key={draft.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h4 className="font-medium">{draft.vendor.name}</h4>
              <p className="text-sm text-gray-600 mt-1">{draft.subject}</p>
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                <Clock size={12} />
                Saved {new Date(draft.lastSavedAt).toLocaleDateString()}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => window.location.href = `/inquiry/${draft.id}/edit`}
                className="p-2 hover:bg-gray-100 rounded"
                title="Continue editing"
              >
                <Edit size={16} />
              </button>
              <button
                onClick={() => handleDelete(draft.id)}
                className="p-2 hover:bg-red-50 text-red-600 rounded"
                title="Delete draft"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
```

**Step 4: Run tests**

Run: `cd apps/web && pnpm test DraftInquiriesList.test`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/components/inquiry/DraftInquiriesList.tsx
git add apps/web/components/inquiry/DraftInquiriesList.test.tsx
git commit -m "feat(inquiry): add draft inquiries list component"
```

---

### Task 10: Quote Comparison Table Component

**Files:**
- Create: `apps/web/components/quotes/QuoteComparisonTable.tsx`
- Create: `apps/web/components/quotes/QuoteComparisonTable.test.tsx`

**Step 1: Write component tests**

```typescript
// apps/web/components/quotes/QuoteComparisonTable.test.tsx
import { render, screen } from '@testing-library/react';
import { QuoteComparisonTable } from './QuoteComparisonTable';

describe('QuoteComparisonTable', () => {
  it('should display quotes in comparison view', () => {
    const quotes = [
      { id: '1', vendorName: 'Vendor A', price: 10000000, rating: 4.5 },
      { id: '2', vendorName: 'Vendor B', price: 12000000, rating: 4.8 }
    ];

    render(<QuoteComparisonTable quotes={quotes} />);
    expect(screen.getByText('Vendor A')).toBeInTheDocument();
    expect(screen.getByText('Vendor B')).toBeInTheDocument();
  });

  it('should highlight best value option', () => {
    // Test best value highlighting
  });
});
```

**Step 2: Run tests**

Run: `cd apps/web && pnpm test QuoteComparisonTable.test`
Expected: FAIL

**Step 3: Implement component**

```typescript
// apps/web/components/quotes/QuoteComparisonTable.tsx
'use client';

import { Check, TrendingUp, Star, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface Quote {
  id: string;
  vendorName: string;
  vendorSlug: string;
  price: number;
  description: string;
  validUntil: string;
  vendorRating: number;
  responseTime?: string;
  validUntilDate: Date;
}

interface QuoteComparisonTableProps {
  quotes: Quote[];
  onSelectQuote: (quoteId: string) => void;
}

export function QuoteComparisonTable({ quotes, onSelectQuote }: QuoteComparisonTableProps) {
  const getBestValue = () => {
    const maxPrice = Math.max(...quotes.map(q => q.price));
    const minPrice = Math.min(...quotes.map(q => q.price));
    const bestRating = Math.max(...quotes.map(q => q.vendorRating));

    return {
      lowestPrice: quotes.find(q => q.price === minPrice),
      highestRated: quotes.find(q => q.vendorRating === bestRating)
    };
  };

  const best = getBestValue();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getDaysUntil = (date: Date) => {
    const days = Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b">
            <th className="text-left p-4 font-semibold">Vendor</th>
            {quotes.map((quote, i) => (
              <th key={quote.id} className="p-4 min-w-[200px]">
                <div className="font-medium">{quote.vendorName}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Price Row */}
          <tr className="border-b hover:bg-gray-50">
            <td className="p-4 font-medium">Price</td>
            {quotes.map((quote, i) => (
              <td key={quote.id} className="p-4 relative">
                {best.lowestPrice?.id === quote.id && (
                  <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                    <TrendingUp size={12} /> Best Value
                  </div>
                )}
                <div className="text-lg font-bold text-blue-600">
                  {formatPrice(quote.price)}
                </div>
              </td>
            ))}
          </tr>

          {/* Rating Row */}
          <tr className="border-b hover:bg-gray-50">
            <td className="p-4 font-medium">Rating</td>
            {quotes.map(quote => (
              <td key={quote.id} className="p-4">
                <div className="flex items-center gap-1">
                  <Star size={16} className="fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{quote.vendorRating}</span>
                  {best.highestRated?.id === quote.id && (
                    <span className="text-xs text-green-600 ml-1">Top rated</span>
                  )}
                </div>
              </td>
            ))}
          </tr>

          {/* Response Time Row */}
          <tr className="border-b hover:bg-gray-50">
            <td className="p-4 font-medium">Response Time</td>
            {quotes.map(quote => (
              <td key={quote.id} className="p-4">
                {quote.responseTime ? (
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Clock size={14} />
                    {quote.responseTime}
                  </div>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
            ))}
          </tr>

          {/* Validity Row */}
          <tr className="border-b hover:bg-gray-50">
            <td className="p-4 font-medium">Valid Until</td>
            {quotes.map(quote => (
              <td key={quote.id} className="p-4">
                <div className="text-sm">
                  {new Date(quote.validUntilDate).toLocaleDateString()}
                  <span className="text-gray-500 ml-2">
                    ({getDaysUntil(quote.validUntilDate)} days left)
                  </span>
                </div>
              </td>
            ))}
          </tr>

          {/* Description Row */}
          <tr className="border-b hover:bg-gray-50">
            <td className="p-4 font-medium">What's Included</td>
            {quotes.map(quote => (
              <td key={quote.id} className="p-4 text-sm">
                {quote.description}
              </td>
            ))}
          </tr>

          {/* Action Row */}
          <tr>
            <td className="p-4"></td>
            {quotes.map(quote => (
              <td key={quote.id} className="p-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelectQuote(quote.id)}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2"
                >
                  <Check size={18} />
                  Select This Vendor
                </motion.button>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
```

**Step 4: Run tests**

Run: `cd apps/web && pnpm test QuoteComparisonTable.test`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/components/quotes/QuoteComparisonTable.tsx
git add apps/web/components/quotes/QuoteComparisonTable.test.tsx
git commit -m "feat(quotes): add comparison table component with smart badges"
```

---

### Task 11: Deal Creation Wizard Component

**Files:**
- Create: `apps/web/components/deals/DealCreationWizard.tsx`
- Create: `apps/web/components/deals/DealCreationWizard.test.tsx`

**Step 1: Write component tests**

```typescript
// apps/web/components/deals/DealCreationWizard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { DealCreationWizard } from './DealCreationWizard';

describe('DealCreationWizard', () => {
  it('should show deal summary before confirmation', () => {
    const quote = {
      id: '1',
      vendorName: 'Vendor A',
      price: 10000000,
      description: 'Bus + Guide'
    };

    render(<DealCreationWizard quote={quote} />);
    expect(screen.getByText('Vendor A')).toBeInTheDocument();
    expect(screen.getByText('10,000,000')).toBeInTheDocument();
  });

  it('should call onConfirm when confirmed', () => {
    const onConfirm = jest.fn();
    const quote = { id: '1', vendorName: 'Vendor A', price: 10000000 };

    render(<DealCreationWizard quote={quote} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole('button', { name: /confirm/i }));

    expect(onConfirm).toHaveBeenCalled();
  });
});
```

**Step 2: Run tests**

Run: `cd apps/web && pnpm test DealCreationWizard.test`
Expected: FAIL

**Step 3: Implement component**

```typescript
// apps/web/components/deals/DealCreationWizard.tsx
'use client';

import { useState } from 'react';
import { Check, AlertCircle, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

interface DealCreationWizardProps {
  quote: {
    id: string;
    vendorName: string;
    vendorSlug: string;
    price: number;
    description: string;
    validUntil: string;
  };
  inquiryDetails: {
    travelDate: string;
    pax: number;
    requirements: string;
  };
  onConfirm: (dealData: any) => void;
  onCancel: () => void;
}

export function DealCreationWizard({ quote, inquiryDetails, onConfirm, onCancel }: DealCreationWizardProps) {
  const [step, setStep] = useState(1);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);

  const checklistItems = [
    { id: 'budget', label: 'Price is within budget', checked: false },
    { id: 'services', label: 'Services match requirements', checked: false },
    { id: 'dates', label: 'Valid until date is acceptable', checked: false },
    { id: 'reviews', label: "I've read vendor reviews", checked: false }
  ];

  const handleCheck = (itemId: string) => {
    setCheckedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const allChecked = checklistItems.every(item => checkedItems.includes(item.id));

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleConfirm = () => {
    onConfirm({
      quoteId: quote.id,
      vendorName: quote.vendorName,
      price: quote.price,
      travelDate: inquiryDetails.travelDate,
      pax: inquiryDetails.pax
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      {step === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h2 className="text-2xl font-bold mb-6">Review & Confirm Deal</h2>

          {/* Deal Summary */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold mb-3">Deal Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Vendor:</span>
                <span className="font-medium">{quote.vendorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Price:</span>
                <span className="font-bold text-blue-600">{formatPrice(quote.price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Travel Date:</span>
                <span className="font-medium">{new Date(inquiryDetails.travelDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pax:</span>
                <span className="font-medium">{inquiryDetails.pax}</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">What's Included:</span>
                </div>
                <p className="text-gray-700 mt-1">{quote.description}</p>
              </div>
            </div>
          </div>

          {/* Checklist */}
          <div className="mb-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <AlertCircle size={18} className="text-orange-500" />
              Before you confirm
            </h3>
            <div className="space-y-2">
              {checklistItems.map(item => (
                <label
                  key={item.id}
                  className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checkedItems.includes(item.id)}
                    onChange={() => handleCheck(item.id)}
                    className="mt-1 w-4 h-4"
                  />
                  <span className={checkedItems.includes(item.id) ? 'line-through text-gray-500' : ''}>
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={() => setStep(2)}
              disabled={!allChecked}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
            >
              <FileText size={18} />
              Review Full Details
            </button>
            <button
              onClick={onCancel}
              className="px-6 py-3 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h2 className="text-2xl font-bold mb-6">Confirm Deal</h2>

          <div className="prose max-w-none mb-6">
            <p className="text-gray-600 mb-4">
              By confirming this deal, you agree to work with <strong>{quote.vendorName}</strong> for your trip.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h4 className="font-semibold text-blue-900 mb-2">What happens next?</h4>
              <ol className="text-sm text-blue-800 space-y-1">
                <li>1. Both you and the vendor will receive a deal confirmation</li>
                <li>2. You can continue chatting here or switch to WhatsApp</li>
                <li>3. The vendor will contact you to finalize details</li>
              </ol>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleConfirm}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-medium flex items-center justify-center gap-2"
            >
              <Check size={18} />
              Confirm Deal
            </button>
            <button
              onClick={() => setStep(1)}
              className="px-6 py-3 border rounded-lg hover:bg-gray-50"
            >
              Back
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
```

**Step 4: Run tests**

Run: `cd apps/web && pnpm test DealCreationWizard.test`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/components/deals/DealCreationWizard.tsx
git add apps/web/components/deals/DealCreationWizard.test.tsx
git commit -m "feat(deals): add deal creation wizard with checklist"
```

---

## Phase 4: Dashboard & Notifications (Week 7-8)

### Task 12: Enhanced Buyer Dashboard

**Files:**
- Modify: `apps/web/app/buyer/page.tsx`
- Create: `apps/web/components/dashboard/BuyerDashboardStats.tsx`

**Step 1: Create dashboard stats component**

```typescript
// apps/web/components/dashboard/BuyerDashboardStats.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { FileText, MessageSquare, CheckCircle, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export function BuyerDashboardStats() {
  const { data: stats } = useQuery({
    queryKey: ['buyer-stats'],
    queryFn: async () => {
      const res = await fetch('/api/buyer/stats');
      return res.json();
    }
  });

  if (!stats) return null;

  const cards = [
    {
      label: 'Active Inquiries',
      value: stats.activeInquiries,
      icon: FileText,
      color: 'bg-blue-500'
    },
    {
      label: 'New Messages',
      value: stats.unreadMessages,
      icon: MessageSquare,
      color: 'bg-green-500'
    },
    {
      label: 'Pending Quotes',
      value: stats.pendingQuotes,
      icon: TrendingUp,
      color: 'bg-orange-500'
    },
    {
      label: 'Closed Deals',
      value: stats.closedDeals,
      icon: CheckCircle,
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3">
            <div className={`${card.color} p-2 rounded-lg`}>
              <card.icon size={20} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{card.value}</p>
              <p className="text-xs text-gray-600">{card.label}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
```

**Step 2: Update buyer dashboard page**

```typescript
// In apps/web/app/buyer/page.tsx, import and use the component
import { BuyerDashboardStats } from '../../components/dashboard/BuyerDashboardStats';
import { DraftInquiriesList } from '../../components/inquiry/DraftInquiriesList';
import { VendorRecommendations } from '../../components/recommendations/VendorRecommendations';

// In the component return, add:
export default function BuyerDashboard() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Welcome back!</h1>

      <BuyerDashboardStats />

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <section>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          {/* Quick action buttons */}
        </section>

        <section>
          <DraftInquiriesList />
        </section>
      </div>

      <section className="mt-8">
        <VendorRecommendations />
      </section>
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add apps/web/components/dashboard/BuyerDashboardStats.tsx
git add apps/web/app/buyer/page.tsx
git commit -m "feat(dashboard): enhance buyer dashboard with stats and quick actions"
```

---

### Task 13: Email Notification Service

**Files:**
- Create: `apps/api/src/services/email.service.ts`
- Create: `apps/api/src/templates/email-templates.ts`
- Test: `apps/api/src/__tests__/services/email.service.test.ts`

**Step 1: Write email service tests**

```typescript
// apps/api/src/__tests__/services/email.service.test.ts
import { EmailService } from '../../services/email.service';

describe('EmailService', () => {
  it('should send draft reminder email', async () => {
    // Test email sending
  });

  it('should handle email preferences', async () => {
    // Test unsubscribe/opt-down
  });
});
```

**Step 2: Run tests**

Run: `cd apps/api && pnpm test email.service.test`
Expected: FAIL

**Step 3: Implement email service**

```typescript
// apps/api/src/services/email.service.ts
import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  async sendDraftReminder(email: string, draftCount: number) {
    await this.resend.emails.send({
      from: 'Travendor <noreply@travendor.id>',
      to: email,
      subject: `You have ${draftCount} incomplete inquiry${draftCount > 1 ? 's' : ''}`,
      html: this.getDraftReminderTemplate(draftCount)
    });
  }

  async sendNewQuotesNotification(email: string, quoteCount: number) {
    await this.resend.emails.send({
      from: 'Travendor <noreply@travendor.id>',
      to: email,
      subject: `You received ${quoteCount} new quote${quoteCount > 1 ? 's' : ''}`,
      html: this.getNewQuotesTemplate(quoteCount)
    });
  }

  async sendWeeklySummary(email: string, data: any) {
    await this.resend.emails.send({
      from: 'Travendor <noreply@travendor.id>',
      to: email,
      subject: 'Your weekly activity summary',
      html: this.getWeeklySummaryTemplate(data)
    });
  }

  private getDraftReminderTemplate(draftCount: number): string {
    return `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif;">
          <h2>Complete Your Inquiry</h2>
          <p>You have ${draftCount} draft inquiry${draftCount > 1 ? 's' : ''} waiting to be sent.</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/buyer/inquiries?tab=drafts">
            <button style="background: #2563eb; color: white; padding: 12px 24px; border: none; border-radius: 8px; cursor: pointer;">
              Continue Now
            </button>
          </a>
        </body>
      </html>
    `;
  }

  private getNewQuotesTemplate(quoteCount: number): string {
    return `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif;">
          <h2>New Quotes Received</h2>
          <p>You have ${quoteCount} new quote${quoteCount > 1 ? 's' : ''} waiting for your review.</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/buyer/inquiries">
            <button style="background: #2563eb; color: white; padding: 12px 24px; border: none; border-radius: 8px; cursor: pointer;">
              View Quotes
            </button>
          </a>
        </body>
      </html>
    `;
  }

  private getWeeklySummaryTemplate(data: any): string {
    return `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif;">
          <h2>Your Weekly Summary</h2>
          <p>Here's what you did this week:</p>
          <ul>
            <li>Inquiries sent: ${data.inquiriesSent}</li>
            <li>Quotes received: ${data.quotesReceived}</li>
            <li>Deals closed: ${data.dealsClosed}</li>
          </ul>
        </body>
      </html>
    `;
  }
}
```

**Step 4: Run tests**

Run: `cd apps/api && pnpm test email.service.test`
Expected: PASS

**Step 5: Commit**

```bash
git add apps/api/src/services/email.service.ts
git add apps/api/src/__tests__/services/email.service.test.ts
git commit -m "feat(notifications): add email notification service with templates"
```

---

### Task 14: A/B Testing Setup

**Files:**
- Create: `apps/api/src/services/ab-testing.service.ts`
- Create: `apps/web/lib/ab-testing.ts`

**Step 1: Create A/B testing service**

```typescript
// apps/api/src/services/ab-testing.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface Experiment {
  id: string;
  name: string;
  variants: string[];
  trafficAllocation: number[];
}

@Injectable()
export class ABTestingService {
  private experiments: Experiment[] = [
    {
      id: 'inquiry-form-2024-04',
      name: 'Quick Modal vs Full Page',
      variants: ['modal', 'full-page'],
      trafficAllocation: [50, 50]
    }
  ];

  constructor(private prisma: PrismaService) {}

  getVariant(userId: string, experimentId: string): string {
    const experiment = this.experiments.find(e => e.id === experimentId);
    if (!experiment) return 'control';

    // Simple hash-based assignment
    const hash = this.hashCode(userId + experimentId);
    const bucket = Math.abs(hash) % 100;

    let cumulative = 0;
    for (let i = 0; i < experiment.variants.length; i++) {
      cumulative += experiment.trafficAllocation[i];
      if (bucket < cumulative) {
        return experiment.variants[i];
      }
    }

    return experiment.variants[0];
  }

  async trackConversion(experimentId: string, variant: string, userId: string) {
    // Track conversion event
    await this.prisma.userInteraction.create({
      data: {
        userId,
        type: 'ab_test_conversion',
        targetType: 'experiment',
        targetId: experimentId,
        metadata: { variant }
      }
    });
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash;
  }
}
```

**Step 2: Create client-side helper**

```typescript
// apps/web/lib/ab-testing.ts
export async function getVariant(experimentId: string): Promise<string> {
  const res = await fetch(`/api/ab-testing/${experimentId}`);
  const { variant } = await res.json();
  return variant;
}

export async function trackConversion(experimentId: string, variant: string) {
  await fetch('/api/ab-testing/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ experimentId, variant })
  });
}
```

**Step 3: Commit**

```bash
git add apps/api/src/services/ab-testing.service.ts
git add apps/web/lib/ab-testing.ts
git commit -m "feat(testing): add A/B testing infrastructure"
```

---

## Final Task: Integration & Testing

### Task 15: End-to-End Integration Testing

**Files:**
- Create: `apps/api/src/__tests__/e2e/conversion-funnel.e2e.test.ts`

**Step 1: Write E2E tests**

```typescript
// apps/api/src/__tests__/e2e/conversion-funnel.e2e.test.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';

describe('Conversion Funnel E2E', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      // ... imports
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('should complete full funnel: draft → inquiry → quote → deal', async () => {
    // Test complete user journey
  });

  it('should send reminders for unresponded inquiries', async () => {
    // Test reminder system
  });

  afterAll(async () => {
    await app.close();
  });
});
```

**Step 2: Run E2E tests**

Run: `cd apps/api && pnpm test e2e`
Expected: PASS

**Step 3: Commit**

```bash
git add apps/api/src/__tests__/e2e/conversion-funnel.e2e.test.ts
git commit -m "test(e2e): add conversion funnel end-to-end tests"
```

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Database migrations run on staging
- [ ] Email service configured
- [ ] A/B tests configured
- [ ] Analytics tracking verified

### Post-Deployment
- [ ] Monitor error rates
- [ ] Check email deliverability
- [ ] Verify A/B test data flowing
- [ ] Monitor key metrics (baseline established)

---

## Success Metrics Tracking

Implement these analytics events:

1. **Browse → Inquiry**: `inquiry_started`, `inquiry_draft_saved`, `inquiry_submitted`
2. **Vendor Response**: `vendor_responded`, `reminder_sent`, `response_time_recorded`
3. **Quote → Deal**: `quote_viewed`, `quote_selected`, `deal_confirmed`
4. **Retention**: `user_returned`, `draft_resumed`, `recommendation_clicked`

---

## Notes for Implementation

- Each task should be completed independently with commits
- Run tests after each implementation
- Use @superpowers:test-driven-development for any new features
- Reference existing code patterns in the codebase
- All components should follow existing design system (glassmorphism, animations)
