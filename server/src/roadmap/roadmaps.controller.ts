import { Controller, Get, Param, UseGuards, Req } from '@nestjs/common';
import { RoadmapsService } from './roadmaps.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';

@Controller('roadmaps')
export class RoadmapsController {
  constructor(private readonly roadmapService: RoadmapsService) {}

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;

    return this.roadmapService.findOne(userId, +id);
  }
}
