import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { GeoModule } from './geo/geo.module';
import { AiPlannerModule } from './ai/ai-planner.module';
import { CacheModule } from './cache/cache.module';
import { NotificationModule } from './notifications/notification.module';
import { ItineraryModule } from './itinerary/itinerary.module';
import { AuthModule } from './auth/auth.module';
import { MemoryModule } from './memory/memory.module';
import { RouteModule } from './route/route.module';
import { SocialModule } from './social/social.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    GeoModule,
    AiPlannerModule,
    CacheModule,
    NotificationModule,
    ItineraryModule,
    AuthModule,
    MemoryModule,
    RouteModule,
    SocialModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
