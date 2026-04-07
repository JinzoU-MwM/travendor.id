import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../lib/prisma';

@Injectable()
export class DraftInquiryService {
  async saveDraft(data: {
    buyerOrganizationId: string;
    vendorId: string;
    requesterId: string;
    subject: string;
    requirements: string;
    draftMetadata?: any;
  }) {
    if (!prisma) {
      throw new Error('Database not available');
    }

    // Check for existing draft
    const existingDraft = await prisma.inquiry.findFirst({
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
      return prisma.inquiry.update({
        where: { id: existingDraft.id },
        data: draftData
      });
    }

    return prisma.inquiry.create({
      data: draftData
    });
  }

  async getUserDrafts(requesterId: string) {
    if (!prisma) {
      throw new Error('Database not available');
    }

    return prisma.inquiry.findMany({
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
    if (!prisma) {
      throw new Error('Database not available');
    }

    const draft = await prisma.inquiry.findUnique({
      where: { id: inquiryId }
    });

    if (!draft || !draft.isDraft) {
      throw new NotFoundException('Draft not found');
    }

    return prisma.inquiry.update({
      where: { id: inquiryId },
      data: {
        isDraft: false,
        status: 'NEW'
      }
    });
  }
}
