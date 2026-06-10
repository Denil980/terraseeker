import { Controller, Get, Query, ParseFloatPipe, ParseIntPipe } from '@nestjs/common';
import { GeoService, SpatialPlace } from './geo.service';

@Controller('geo')
export class GeoController {
  constructor(private geoService: GeoService) {}

  @Get('nearby')
  async getNearby(
    @Query('longitude', ParseFloatPipe) longitude: number,
    @Query('latitude', ParseFloatPipe) latitude: number,
    @Query('radius', ParseIntPipe) radius: number,
    @Query('category') category?: string,
  ): Promise<SpatialPlace[]> {
    return this.geoService.findNearby(longitude, latitude, radius, category);
  }

  @Get('box')
  async getInBoundingBox(
    @Query('minLng', ParseFloatPipe) minLng: number,
    @Query('minLat', ParseFloatPipe) minLat: number,
    @Query('maxLng', ParseFloatPipe) maxLng: number,
    @Query('maxLat', ParseFloatPipe) maxLat: number,
  ): Promise<SpatialPlace[]> {
    return this.geoService.findInBoundingBox(minLng, minLat, maxLng, maxLat);
  }
}
