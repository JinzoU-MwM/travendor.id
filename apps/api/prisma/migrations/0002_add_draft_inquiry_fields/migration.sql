-- AlterInquiry
ALTER TABLE "Inquiry" ADD COLUMN "isDraft" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "draftMetadata" JSONB,
ADD COLUMN "lastSavedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "Inquiry_requesterId_isDraft_idx" ON "Inquiry"("requesterId", "isDraft");
