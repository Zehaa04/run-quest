import {
  Controller,
  Delete,
  Get, Header,
  HttpCode,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async getProfile(@Req() req) {
    const profile = await this.usersService.findProfile(req.user.id);

    return toResource(profile, {
      self: '/v1/users/me',
      characters: '/v1/characters',
      activities: '/v1/activities',
      stravaStatus: '/v1/integrations/status',
    });
  }

  @Delete('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  async removeOwnUser(@Req() req) {
    await this.usersService.remove(req.user.id);
  }

  @Get('me/game-progress')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async getGameProgress(@Req() req) {
    const gameProgress = await this.usersService.getGameProgress(req.user.id);

    return toResource(gameProgress, {
      self: '/v1/users/me/game-progress',
      profile: '/v1/users/me',
      characters: '/v1/characters',
    });
  }
}
