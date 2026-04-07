import { Injectable } from '@nestjs/common';
import { prisma } from '../lib/prisma';

@Injectable()
export class VendorMetricsService {
  async calculateResponseRate(vendorId: string): Promise<number> {
    const totalInquiries = await prisma!.inquiry.count({
      where: { vendorId }
    });

    const respondedInquiries = await prisma!.inquiry.count({
      where: {
        vendorId,
        chatMessages: { some: {} }
      }
    });

    return totalInquiries > 0 ? (respondedInquiries / totalInquiries) * 100 : 0;
  }

  async calculateAvgResponseTime(vendorId: string): Promise<number> {
    const inquiries = await prisma!.inquiry.findMany({
      where: {
        vendorId,
        chatMessages: { some: {} }
      },
      include: {
        chatMessages: {
          orderBy: { createdAt: 'asc' },
          take: 1
        }
      }
    });

    if (inquiries.length === 0) return 0;

    const totalHours = inquiries.reduce((sum, inquiry) => {
      const firstMessage = inquiry.chatMessages[0];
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

    return prisma!.vendor.update({
      where: { id: vendorId },
      data: {
        responseRate,
        avgResponseHours
      }
    });
  }
}
