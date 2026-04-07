import { Injectable } from '@nestjs/common';
import { prisma } from '../lib/prisma';

@Injectable()
export class RecommendationService {
  async getRecommendations(userId: string, limit = 5) {
    // Get user's past inquiries
    const pastInquiries = await prisma!.inquiry.findMany({
      where: { requesterId: userId },
      include: { vendor: true },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    // Extract categories and locations
    const categorySet = new Set(pastInquiries.map(i => i.vendor.categorySlug).filter(Boolean));
    const locationSet = new Set(pastInquiries.map(i => i.vendor.city).filter(Boolean));
    const categories = Array.from(categorySet);
    const locations = Array.from(locationSet);

    // If no categories or locations found, return empty array
    if (categories.length === 0 && locations.length === 0) {
      return [];
    }

    // Find similar vendors
    const recommendedVendors = await prisma!.vendor.findMany({
      where: {
        status: 'PUBLISHED',
        verified: true,
        OR: [
          ...(categories.length > 0 ? [{ categorySlug: { in: categories } }] : []),
          ...(locations.length > 0 ? [{ city: { in: locations } }] : []),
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

      const rec = await prisma!.recommendation.create({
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
    if (vendor.categorySlug && categories.includes(vendor.categorySlug)) {
      return `Based on your interest in ${vendor.categoryName}`;
    }
    if (vendor.city && locations.includes(vendor.city)) {
      return `Popular in ${vendor.city}`;
    }
    return 'Recommended for you';
  }

  private calculateConfidence(vendor: any, pastInquiries: any[]): number {
    // Simple confidence calculation
    const matchingCategory = vendor.categorySlug && pastInquiries.some(i => i.vendor.categorySlug === vendor.categorySlug);
    const matchingLocation = vendor.city && pastInquiries.some(i => i.vendor.city === vendor.city);

    if (matchingCategory && matchingLocation) return 0.9;
    if (matchingCategory) return 0.7;
    if (matchingLocation) return 0.5;
    return 0.3;
  }

  async trackClick(recommendationId: string) {
    return prisma!.recommendation.update({
      where: { id: recommendationId },
      data: { clicked: true }
    });
  }
}
