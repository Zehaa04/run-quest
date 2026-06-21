import {
  Controller,
  Delete,
  Get, Header,
  HttpCode,
  Param,
  ParseIntPipe,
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
      self: '/users/me',
      characters: '/characters',
      activities: '/activities',
      stravaStatus: '/integrations/strava/status',
    });
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  async removeOwnUser(
    @Param('id', ParseIntPipe) id: number,
    @Req() req,
  ): Promise<void> {
    await this.usersService.removeOwnUser(req.user.id, id);
  }
}
