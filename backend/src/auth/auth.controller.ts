import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body('username') username: string) {
    return this.authService.login(username);
  }

  @Post('signup')
  async signup(
    @Body('username') username: string,
    @Body('fullName') fullName?: string,
    @Body('avatarUrl') avatarUrl?: string,
    @Body('countriesVisited') countriesVisited?: string[],
  ) {
    return this.authService.signup({
      username,
      fullName,
      avatarUrl,
      countriesVisited,
    });
  }

  @Get('profile/:id')
  async getProfile(@Param('id') id: string) {
    return this.authService.getProfile(id);
  }
}
