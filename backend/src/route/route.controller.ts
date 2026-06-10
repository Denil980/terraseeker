import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { RouteService } from './route.service';

@Controller('routes')
export class RouteController {
  constructor(private readonly routeService: RouteService) {}

  @Post('calculate')
  async calculateRoutes(
    @Body('startName') startName: string,
    @Body('startLat') startLat: number,
    @Body('startLng') startLng: number,
    @Body('endName') endName: string,
    @Body('endLat') endLat: number,
    @Body('endLng') endLng: number,
    @Body('mode') mode: string,
  ) {
    if (!startLat || !startLng || !endLat || !endLng || !mode) {
      throw new BadRequestException('Missing coordinates or transit mode parameters');
    }

    return this.routeService.calculateRoutes(
      startName || 'Origin',
      Number(startLat),
      Number(startLng),
      endName || 'Destination',
      Number(endLat),
      Number(endLng),
      mode,
    );
  }
}
