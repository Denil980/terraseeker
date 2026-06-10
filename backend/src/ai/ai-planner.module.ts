import { Module } from '@nestjs/common';
import { AiPlannerService } from './ai-planner.service';
import { AiPlannerController } from './ai-planner.controller';

@Module({
  providers: [AiPlannerService],
  controllers: [AiPlannerController],
  exports: [AiPlannerService],
})
export class AiPlannerModule {}
