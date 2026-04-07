import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';
import { prisma } from '../lib/prisma';
import {
  draftReminderTemplate,
  newQuotesNotificationTemplate,
  buyerWeeklySummaryTemplate,
  vendorWeeklySummaryTemplate,
} from '../templates/email-templates';

interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resend: Resend;
  private readonly fromEmail: string;
  private readonly fromName: string;
  private readonly appBaseUrl: string;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      this.logger.warn('RESEND_API_KEY not configured. Email service will be disabled.');
    }

    this.resend = new Resend(apiKey || '');
    this.fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@travendor.id';
    this.fromName = process.env.RESEND_FROM_NAME || 'Travendor';
    this.appBaseUrl = process.env.APP_BASE_URL || 'http://localhost:3000';
  }

  private isEnabled(): boolean {
    return !!process.env.RESEND_API_KEY;
  }

  private async sendEmail(params: {
    to: string | string[];
    subject: string;
    html: string;
    userId?: string;
  }): Promise<EmailResult> {
    if (!this.isEnabled()) {
      this.logger.warn('Email service is disabled. Skipping email send.');
      return { success: false, error: 'Email service disabled' };
    }

    try {
      // Check user email preferences
      if (params.userId) {
        const canSend = await this.checkEmailPreferences(params.userId);
        if (!canSend) {
          this.logger.log(`User ${params.userId} has opted out of emails`);
          return { success: false, error: 'User opted out' };
        }
      }

      const result = await this.resend.emails.send({
        from: `${this.fromName} <${this.fromEmail}>`,
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
      });

      this.logger.log(`Email sent successfully to ${params.to}`);

      return {
        success: true,
        messageId: result.data?.id,
      };
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${params.to}`,
        error instanceof Error ? error.stack : String(error)
      );

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async checkEmailPreferences(userId: string): Promise<boolean> {
    try {
      const user = await prisma!.user.findUnique({
        where: { id: userId },
        select: { emailPreferences: true },
      });

      if (!user) {
        return true; // Default to true if user not found
      }

      const preferences = user.emailPreferences as any;
      return preferences?.enabled !== false;
    } catch (error) {
      this.logger.error(`Failed to check email preferences for user ${userId}`, error);
      return true; // Default to true on error
    }
  }

  /**
   * Send draft reminder email to buyer
   */
  async sendDraftReminder(email: string, params: {
    userName: string;
    draftCount: number;
    userId?: string;
  }): Promise<EmailResult> {
    const html = draftReminderTemplate({
      userName: params.userName,
      draftCount: params.draftCount,
      appBaseUrl: this.appBaseUrl,
    });

    return this.sendEmail({
      to: email,
      subject: `Anda memiliki ${params.draftCount} inquiry draft yang belum dikirim`,
      html,
      userId: params.userId,
    });
  }

  /**
   * Send new quotes notification email to buyer
   */
  async sendNewQuotesNotification(email: string, params: {
    userName: string;
    quoteCount: number;
    inquiryTitle: string;
    userId?: string;
  }): Promise<EmailResult> {
    const html = newQuotesNotificationTemplate({
      userName: params.userName,
      quoteCount: params.quoteCount,
      inquiryTitle: params.inquiryTitle,
      appBaseUrl: this.appBaseUrl,
    });

    return this.sendEmail({
      to: email,
      subject: `Anda mendapat ${params.quoteCount} penawaran baru`,
      html,
      userId: params.userId,
    });
  }

  /**
   * Send weekly summary email to buyer
   */
  async sendBuyerWeeklySummary(email: string, params: {
    userName: string;
    stats: {
      newInquiries: number;
      pendingResponses: number;
      newQuotes: number;
      completedDeals: number;
    };
    period: string;
    userId?: string;
  }): Promise<EmailResult> {
    const html = buyerWeeklySummaryTemplate({
      userName: params.userName,
      stats: params.stats,
      period: params.period,
      appBaseUrl: this.appBaseUrl,
    });

    return this.sendEmail({
      to: email,
      subject: `Ringkasan mingguan Travendor Anda`,
      html,
      userId: params.userId,
    });
  }

  /**
   * Send weekly summary email to vendor
   */
  async sendVendorWeeklySummary(email: string, params: {
    userName: string;
    stats: {
      newInquiries: number;
      respondedInquiries: number;
      pendingQuotes: number;
      responseRate: number;
    };
    period: string;
    userId?: string;
  }): Promise<EmailResult> {
    const html = vendorWeeklySummaryTemplate({
      userName: params.userName,
      stats: params.stats,
      period: params.period,
      appBaseUrl: this.appBaseUrl,
    });

    return this.sendEmail({
      to: email,
      subject: `Ringkasan mingguan Travendor Anda`,
      html,
      userId: params.userId,
    });
  }

  /**
   * Batch send draft reminders to multiple buyers
   */
  async sendDraftRemindersBatch(recipients: Array<{
    email: string;
    userName: string;
    draftCount: number;
    userId: string;
  }>): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const recipient of recipients) {
      try {
        const result = await this.sendDraftReminder(recipient.email, recipient);
        if (result.success) {
          success++;
        } else {
          failed++;
        }
      } catch (error) {
        this.logger.error(`Failed to send draft reminder to ${recipient.email}`, error);
        failed++;
      }
    }

    this.logger.log(`Batch draft reminders complete: ${success} sent, ${failed} failed`);
    return { success, failed };
  }

  /**
   * Batch send new quotes notifications
   */
  async sendNewQuotesNotificationsBatch(recipients: Array<{
    email: string;
    userName: string;
    quoteCount: number;
    inquiryTitle: string;
    userId: string;
  }>): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const recipient of recipients) {
      try {
        const result = await this.sendNewQuotesNotification(recipient.email, recipient);
        if (result.success) {
          success++;
        } else {
          failed++;
        }
      } catch (error) {
        this.logger.error(`Failed to send quotes notification to ${recipient.email}`, error);
        failed++;
      }
    }

    this.logger.log(`Batch quotes notifications complete: ${success} sent, ${failed} failed`);
    return { success, failed };
  }

  /**
   * Update user email preferences
   */
  async updateEmailPreferences(userId: string, preferences: {
    enabled?: boolean;
    draftReminders?: boolean;
    quoteNotifications?: boolean;
    weeklySummary?: boolean;
  }): Promise<void> {
    try {
      await prisma!.user.update({
        where: { id: userId },
        data: {
          emailPreferences: preferences,
        },
      });

      this.logger.log(`Updated email preferences for user ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to update email preferences for user ${userId}`, error);
      throw error;
    }
  }

  /**
   * Get user email preferences
   */
  async getEmailPreferences(userId: string): Promise<any> {
    try {
      const user = await prisma!.user.findUnique({
        where: { id: userId },
        select: { emailPreferences: true },
      });

      return user?.emailPreferences || {
        enabled: true,
        draftReminders: true,
        quoteNotifications: true,
        weeklySummary: true,
      };
    } catch (error) {
      this.logger.error(`Failed to get email preferences for user ${userId}`, error);
      throw error;
    }
  }
}
