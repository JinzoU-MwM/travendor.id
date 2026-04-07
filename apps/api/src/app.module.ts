import { Module } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller';
import { PublicController } from './controllers/public.controller';
import { FavoritesController } from './controllers/favorites.controller';
import { ReviewsController } from './controllers/reviews.controller';
import { InquiriesController } from './controllers/inquiries.controller';
import { VendorController } from './controllers/vendor.controller';
import { WorkspacesController } from './controllers/workspaces.controller';
import { AdminController } from './controllers/admin.controller';
import { WebsocketModule } from './websocket/websocket.module';
import { DraftInquiryService } from './services/draft-inquiry.service';

@Module({
  imports: [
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
  ],
  providers: [
    DraftInquiryService,
  ],
})
export class AppModule {}
