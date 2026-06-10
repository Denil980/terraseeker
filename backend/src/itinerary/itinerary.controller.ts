import { Controller, Get, Post, Delete, Param, Query, Body, Headers, UnauthorizedException } from '@nestjs/common';
import { ItineraryService } from './itinerary.service';

@Controller()
export class ItineraryController {
  constructor(private itineraryService: ItineraryService) {}

  @Get('itineraries/public')
  async getPublic() {
    return this.itineraryService.getPublicItineraries();
  }

  @Get('itineraries/user/:userId')
  async getByUser(@Param('userId') userId: string) {
    return this.itineraryService.getByUserId(userId);
  }

  @Get('itineraries/:id')
  async getById(@Param('id') id: string) {
    return this.itineraryService.getById(id);
  }

  @Delete('itineraries/:id')
  async deleteItinerary(
    @Param('id') id: string,
    @Headers('x-user-id') userId?: string,
  ) {
    if (!userId) throw new UnauthorizedException('Authentication token / User header is required');
    return this.itineraryService.delete(id, userId);
  }

  @Post('itineraries/:id/public')
  async toggleVisibility(
    @Param('id') id: string,
    @Body('isPublic') isPublic: boolean,
    @Headers('x-user-id') userId?: string,
  ) {
    if (!userId) throw new UnauthorizedException('Authentication token / User header is required');
    return this.itineraryService.togglePublic(id, userId, isPublic);
  }

  @Get('community/feed')
  async getFeed() {
    return this.itineraryService.getCommunityFeed();
  }

  @Post('community/posts')
  async createPost(
    @Body('content') content: string,
    @Body('imageUrl') imageUrl: string,
    @Body('placeId') placeId?: string,
    @Headers('x-user-id') userId?: string,
  ) {
    if (!userId) throw new UnauthorizedException('Authentication token / User header is required');
    return this.itineraryService.createCommunityPost(userId, content, imageUrl, placeId);
  }
}
