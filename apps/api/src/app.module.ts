import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthController } from './controllers/auth.controller';
import { PublicController } from './controllers/public.controller';
import { FavoritesController } from './controllers/favorites.controller';
import { ReviewsController } from './controllers/reviews.controller';
import { InquiriesController } from './controllers/inquiries.controller';
import { VendorController } from './controllers/vendor.controller';
import { WorkspacesController } from './controllers/workspaces.controller';
import { AdminController } from './controllers/admin.controller';
import { RecommendationsController } from './controllers/recommendations.controller';
import { ABTestingController } from './controllers/ab-testing.controller';
import { WebsocketModule } from './websocket/websocket.module';
import { DraftInquiryService } from './services/draft-inquiry.service';
import { VendorReminderService } from './services/vendor-reminder.service';
import { VendorReminderJob } from './jobs/vendor-reminder.job';
import { RecommendationService } from './services/recommendation.service';
import { ABTestingService } from './services/ab-testing.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    WebsocketModule,
  ],
  controllers: [
    AuthController,
    PublicController,
    FavoritesController,
    ReviewsController,
    InquiriesController,
    VendorController,
    WorkspacesController,
    AdminController,
    RecommendationsController,
    ABTestingController,
  ],
  providers: [
    DraftInquiryService,
    VendorReminderService,
    VendorReminderJob,
    RecommendationService,
    ABTestingService,
  ],
})
export class AppModule {}
