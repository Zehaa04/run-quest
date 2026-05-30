import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, NotImplementedException, UnauthorizedException } from '@nestjs/common';
import { RoadmapService } from './roadmap.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth-guard';

@Controller('roadmap')
export class RoadmapController {
  constructor(private readonly roadmapService: RoadmapService) {}

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;

    return this.roadmapService.findOne(userId, +id);
  }
}
