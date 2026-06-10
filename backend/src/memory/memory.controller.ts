import { Controller, Get, Post, Body, Param, Headers } from '@nestjs/common';
import { MemoryService } from './memory.service';
import { MockDb } from '../prisma/mock-db';

@Controller('memories')
export class MemoryController {
  constructor(private readonly memoryService: MemoryService) {}

  @Get('place/:placeId')
  async getMemoryByPlace(
    @Param('placeId') placeId: string,
    @Headers('x-user-id') userIdHeader?: string,
  ) {
    // Default to the main explorer user if no header is present
    const userId = userIdHeader || 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f';
    
    // If it's a map page hardcoded ID, map it to the seed UUID
    const resolvedPlaceId = this.resolvePlaceId(placeId);
    
    const memory = await this.memoryService.getMemory(userId, resolvedPlaceId);
    return memory || null;
  }

  @Get('user/:userId')
  async getMemoriesByUser(@Param('userId') userId: string) {
    return this.memoryService.getUserMemories(userId);
  }

  @Post()
  async saveMemory(
    @Body() body: {
      placeId: string;
      notes?: string;
      rating?: number;
      dateVisited?: string;
      budgetSpent?: number;
      experience?: string;
      photos?: string[];
      videos?: string[];
      placeDetails?: {
        name: string;
        category: string;
        country: string;
        city?: string;
        longitude: number;
        latitude: number;
      };
    },
    @Headers('x-user-id') userIdHeader?: string,
  ) {
    const userId = userIdHeader || 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f';
    let placeId = body.placeId;

    // Handle map client-side hardcoded IDs
    placeId = this.resolvePlaceId(placeId);

    // If it's a dynamic geocoded search spot and placeDetails is provided, create the place in the mock db first
    if ((placeId.startsWith('dynamic-') || !MockDb.findPlaceById(placeId)) && body.placeDetails) {
      const newPlace = MockDb.createPlace({
        name: body.placeDetails.name,
        category: body.placeDetails.category || 'adventure',
        country: body.placeDetails.country,
        city: body.placeDetails.city,
        longitude: body.placeDetails.longitude,
        latitude: body.placeDetails.latitude,
        rating: 4.5,
      });
      placeId = newPlace.id; // Map the memory to the newly generated database place ID
    }

    return this.memoryService.upsertMemory(userId, placeId, {
      notes: body.notes,
      rating: body.rating,
      dateVisited: body.dateVisited ? new Date(body.dateVisited) : new Date(),
      budgetSpent: body.budgetSpent,
      experience: body.experience,
      photos: body.photos || [],
      videos: body.videos || [],
    });
  }

  private resolvePlaceId(placeId: string): string {
    const mapping: Record<string, string> = {
      'kyoto': 'e1d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',    // Golden Pavilion
      'patagonia': 'e6d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',  // Base Las Torres
      'matterhorn': 'e7d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', // Matterhorn Peak
      'serengeti': 'e8d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',  // Serengeti Savanna
    };
    return mapping[placeId] || placeId;
  }
}
