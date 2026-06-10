import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import { AiPlannerService } from './ai-planner.service';

@Controller('ai')
export class AiPlannerController {
  constructor(private plannerService: AiPlannerService) {}

  @Post('generate')
  async generateItinerary(
    @Body('prompt') prompt: string,
    @Body('userId') userId: string,
    @Body('budget') budget?: string,
    @Body('duration') duration?: number,
    @Body('style') style?: string,
    @Body('notesText') notesText?: string,
  ) {
    // Return structured itinerary mapped and saved in DB
    return this.plannerService.generateItinerary(prompt, userId, budget, duration, style, notesText);
  }

  @Get('search-places')
  async searchPlaces(@Query('q') query: string) {
    return this.plannerService.searchVectorPlaces(query);
  }
}
