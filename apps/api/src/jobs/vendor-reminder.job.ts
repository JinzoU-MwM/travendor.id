import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { VendorReminderService } from '../services/vendor-reminder.service';

@Injectable()
export class VendorReminderJob {
  private readonly logger = new Logger(VendorReminderJob.name);

  constructor(private readonly reminderService: VendorReminderService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleUnrespondedInquiries() {
    this.logger.log('Starting vendor reminder job check...');

    try {
      const result = await this.reminderService.checkUnrespondedInquiries();

      this.logger.log(
        `Vendor reminder job completed. Sent ${result.gentleReminders} gentle reminders and ${result.escalatedReminders} escalated reminders.`
      );

      return result;
    } catch (error) {
      this.logger.error('Vendor reminder job failed', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }

  // Optional: Add a daily summary cron job
  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async dailyReminderSummary() {
    this.logger.log('Generating daily vendor reminder summary...');

    try {
      const stats = await this.reminderService.getReminderStats();

      this.logger.log(
        `Daily summary: ${stats.totalNew} total new inquiries, ${stats.needsGentleReminder} need gentle reminders, ${stats.needsEscalatedReminder} need escalated reminders.`
      );

      return stats;
    } catch (error) {
      this.logger.error('Failed to generate daily reminder summary', error instanceof Error ? error.stack : String(error));
      throw error;
    }
  }
}
