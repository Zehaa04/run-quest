import { Controller, Delete, HttpCode, Param, ParseIntPipe, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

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
