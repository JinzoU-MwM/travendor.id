# Progressive Conversion Funnel - Design Document

**Date:** 2026-04-07
**Author:** Claude Code
**Status:** Approved Design
**Timeline:** 6-8 weeks implementation

---

## Overview

This design addresses conversion drop-offs across the entire buyer funnel by implementing targeted improvements at each stage: browse→inquiry, vendor response, and quote→deal. The approach focuses on removing friction and providing clear guidance to users.

---

## Problem Statement

Current conversion challenges:
- Buyers browse vendors but don't complete inquiries
- Low vendor response rates to inquiries
- Buyers receive quotes but don't convert to deals
- Limited user retention and repeat usage

---

## Solution: Progressive Conversion Funnel

### Stage 1: Browse → Inquiry Improvements

#### Quick Inquiry Modal
**Purpose:** Reduce friction in inquiry submission

**Features:**
- Modal overlay instead of page navigation
- Pre-filled vendor information
- Minimal required fields: travel date, pax, budget (optional), notes
- Multi-vendor option: "Send to 2-3 similar vendors"
- Auto-save on close (draft)

**UI Components:**
- `QuickInquiryModal.tsx` - Main modal component
- `DraftIndicator.tsx` - Shows saved draft status
- `MultiVendorToggle.tsx` - Checkbox for multi-vendor

#### Saved Inquiries System
**Purpose:** Capture intent, allow completion later

**Features:**
- Automatic draft saving
- "Continue your inquiry" dashboard section
- Auto-reminder notifications after 24 hours
- One-click resume from drafts

**Database Changes:**
```prisma
model Inquiry {
  // ... existing fields
  isDraft       Boolean  @default(true)
  lastSavedAt   DateTime @default(now())
  draftMetadata Json?
}
```

#### Vendor Card Enhancements
**Purpose:** Build trust, set expectations

**Features:**
- Response rate badge: "92% response rate"
- Response time indicator: "Usually replies in 2 hours"
- Verified status prominence
- Online status indicator

**Database Changes:**
```prisma
model Vendor {
  // ... existing fields
  responseRate      Float?
  avgResponseHours  Float?
  isOnline          Boolean  @default(false)
}
```

---

### Stage 2: Vendor Response Improvements

#### Smart Notification System
**Purpose:** Prompt timely vendor responses

**Features:**
- Immediate push notification for new inquiries
- "Hot lead" indicators (budget match, active buyer)
- Daily digest of matching inquiries
- Response time tracking dashboard

**Notification Types:**
- Real-time: New inquiry received
- 2-hour: Gentle reminder
- 6-hour: Escalation reminder
- Daily: Inquiry digest

#### Response Incentives
**Purpose:** Motivate consistent vendor engagement

**Features:**
- Response streak badges (3, 7, 30 days)
- Weekly "Top responder" leaderboard
- Search priority boost for responsive vendors
- Public response metrics on profile

#### Buyer Communication
**Purpose:** Manage buyer expectations, reduce anxiety

**Features:**
- Expected response time display
- "We've reminded them" message after delays
- Real-time vendor online status
- Alternative vendor suggestions if no response

---

### Stage 3: Quote → Deal Improvements

#### Simplified Quote Comparison
**Purpose:** Make decision-making easier

**Features:**
- Visual comparison table
- Key highlights: price, rating, response time
- Smart badges: "Best value", "Fastest response", "Highest rated"
- One-click clarification requests
- Expandable detailed view

**UI Components:**
- `QuoteComparisonTable.tsx` - Main comparison view
- `QuoteHighlightBadges.tsx` - Smart badges
- `ClarificationRequestModal.tsx` - Ask questions

#### Streamlined Deal Creation
**Purpose:** Remove friction in deal finalization

**Features:**
- One-click "Select this vendor"
- Pre-populated deal summary
- Simple confirmation flow
- Automatic notifications to both parties

**UI Components:**
- `DealCreationWizard.tsx` - Step-by-step deal creation
- `DealSummaryPreview.tsx` - Pre-deal summary
- `DealConfirmationPage.tsx` - Final confirmation

#### Deal Checklist
**Purpose:** Reduce buyer uncertainty

**Checklist Items:**
- ✅ Price within budget?
- ✅ Services match requirements?
- ✅ Valid until date acceptable?
- ✅ Read vendor reviews?

#### Post-Deal Handoff
**Purpose:** Smooth transition to communication

**Features:**
- Deal confirmation with vendor contact
- Platform chat vs WhatsApp choice
- Deal summary PDF for both parties
- Follow-up reminders

---

### Stage 4: Retention & Re-engagement

#### Email Notification System
**Purpose:** Bring users back to platform

**Email Types:**
- "New quotes waiting" notifications
- "New message from vendor" alerts
- Weekly activity summary
- Monthly deal recap
- Vendor recommendations

#### Smart Recommendations
**Purpose:** Increase repeat usage

**Features:**
- "Based on your trip to X" vendor suggestions
- "Other buyers also inquired about" related vendors
- New vendors in favorite categories
- Seasonal trip suggestions

**API Endpoint:**
```
GET /users/me/recommendations
Response: {
  vendors: Vendor[],
  reason: string,
  confidence: number
}
```

#### Dashboard Enhancements
**Purpose:** Central hub for user activity

**Features:**
- Active inquiries prominently displayed
- Quick action buttons
- Unified activity timeline
- Saved/favorites vendors section
- Pending notifications counter

---

## Technical Architecture

### New Frontend Components

```
apps/web/src/components/
├── inquiry/
│   ├── QuickInquiryModal.tsx
│   ├── DraftInquiriesList.tsx
│   └── MultiVendorToggle.tsx
├── quotes/
│   ├── QuoteComparisonTable.tsx
│   ├── QuoteHighlightBadges.tsx
│   └── ClarificationRequestModal.tsx
├── deals/
│   ├── DealCreationWizard.tsx
│   ├── DealSummaryPreview.tsx
│   └── DealConfirmationPage.tsx
├── notifications/
│   ├── NotificationPreferences.tsx
│   └── NotificationBell.tsx
└── recommendations/
    └── VendorRecommendations.tsx
```

### New API Endpoints

```
POST /inquiries/draft              # Save draft inquiry
GET  /inquiries/drafts             # List user drafts
POST /inquiries/{id}/remind        # Remind vendor
POST /deals/from-quote             # Create deal from quote
GET  /users/me/recommendations     # Get recommendations
GET  /vendors/{id}/response-stats  # Vendor response metrics
POST /notifications/preferences    # Update notification settings
```

### Database Schema Changes

```prisma
// Add to existing Inquiry model
model Inquiry {
  // ... existing fields
  isDraft       Boolean  @default(true)
  lastSavedAt   DateTime @default(now())
  draftMetadata Json?
}

// Add to existing Vendor model
model Vendor {
  // ... existing fields
  responseRate      Float?
  avgResponseHours  Float?
  isOnline          Boolean  @default(false)
  lastOnlineAt      DateTime?
}

// New models
model Notification {
  id          String   @id @default(uuid())
  userId      String
  type        String
  title       String
  message     String
  actionUrl   String?
  isRead      Boolean  @default(false)
  createdAt   DateTime @default(now())

  @@index([userId, isRead])
}

model UserInteraction {
  id          String   @id @default(uuid())
  userId      String
  type        String
  metadata    Json?
  createdAt   DateTime @default(now())

  @@index([userId, createdAt])
}

model Recommendation {
  id          String   @id @default(uuid())
  userId      String
  vendorId    String
  reason      String
  confidence  Float
  clicked     Boolean  @default(false)
  createdAt   DateTime @default(now())

  @@index([userId, clicked])
}
```

### Email Service Integration

**Provider:** Resend or SendGrid

**Email Templates:**
1. `new-quotes.html` - New quotes waiting
2. `new-message.html` - New message received
3. `weekly-summary.html` - Weekly activity digest
4. `monthly-recap.html` - Monthly deal summary
5. `vendor-recommendations.html` - Personalized suggestions
6. `draft-reminder.html` - Complete your inquiry

**Notification Service Module:**
```typescript
// apps/api/src/notifications/notifications.module.ts
- Template management
- Preference handling
- Delivery tracking
- Batch sending
- Unsubscribe management
```

---

## Implementation Phases

### Phase 1: Quick Wins (Week 1-2)
- Quick inquiry modal
- Draft saving system
- Vendor card enhancements
- Response rate tracking

### Phase 2: Vendor Engagement (Week 3-4)
- Smart notification system
- Response reminders
- Vendor dashboard improvements
- Response streaks/leaderboard

### Phase 3: Deal Flow (Week 5-6)
- Quote comparison table
- Deal creation wizard
- Deal checklist
- Post-confirmation flow

### Phase 4: Retention (Week 7-8)
- Email notification system
- Smart recommendations
- Dashboard improvements
- A/B testing setup

---

## Testing Strategy

### A/B Tests to Run

1. **Inquiry Modal**
   - Variant A: Current full-page form
   - Variant B: Quick modal
   - Metric: Inquiry completion rate

2. **Vendor Response Rates**
   - Variant A: No reminders
   - Variant B: 2-hour + 6-hour reminders
   - Metric: Vendor response rate and time

3. **Quote Comparison**
   - Variant A: List view
   - Variant B: Comparison table
   - Metric: Time to deal, deal conversion rate

4. **Multi-vendor Default**
   - Variant A: Single vendor default
   - Variant B: Multi-vendor default
   - Metric: Average vendors per inquiry

### Key Metrics to Track

**Conversion Metrics:**
- Browse → Inquiry rate
- Inquiry → Vendor response rate
- Quote → Deal conversion rate
- Draft → Published inquiry rate

**Engagement Metrics:**
- Messages per inquiry
- Time spent on platform
- Return user rate (7-day, 30-day)
- Vendor response time

**Business Metrics:**
- Total inquiries created
- Total deals closed
- Average deal value
- Buyer retention rate

### User Feedback Collection

- In-app feedback after deal creation
- Quarterly user surveys
- Monitor support ticket patterns
- Track feature usage analytics

---

## Success Criteria

**Minimum Viable Success:**
- 20% increase in browse → inquiry conversion
- 15% improvement in vendor response rate
- 10% increase in quote → deal conversion
- 25% improvement in 30-day retention

**Stretch Goals:**
- 40% increase in browse → inquiry conversion
- 30% improvement in vendor response rate
- 25% increase in quote → deal conversion
- 50% improvement in 30-day retention

---

## Risk Mitigation

**Risk: Email fatigue**
- Mitigation: Smart frequency capping, preference controls

**Risk: Vendor notification overload**
- Mitigation: Daily digest option, quiet hours

**Risk: Complex state management for drafts**
- Mitigation: Simplified draft model, auto-cleanup after 30 days

**Risk: Recommendation quality**
- Mitigation: Start with simple rules, gradually add ML

---

## Next Steps

1. **Review and approval** of this design document
2. **Create detailed implementation plan** using writing-plans skill
3. **Set up tracking and analytics** for baseline metrics
4. **Begin Phase 1 implementation**

---

## Appendix: Mockups

*Note: Visual mockups to be added during implementation planning phase*

**Key Screens:**
1. Quick inquiry modal with multi-vendor toggle
2. Draft inquiries dashboard section
3. Vendor card with response metrics
4. Quote comparison table
5. Deal creation wizard flow
6. Enhanced buyer dashboard
