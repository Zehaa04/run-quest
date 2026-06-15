import {Controller, Get, Param, Post, Query, Req, UseGuards} from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import {JwtAuthGuard} from "../auth/guards/jwt-auth-guard";

@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(
      @Req() req: any,
      @Query('page') page?: string,
      @Query('limit') limit?: string,
  ) {
    const userId = req.user.id;

    return this.activitiesService.findAll(
        userId,
        page ? parseInt(page, 10) : undefined,
        limit ? parseInt(limit, 10) : undefined,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;

    return this.activitiesService.findOne(userId, id);
  }

  @Post('seed')
  @UseGuards(JwtAuthGuard)
  seed(@Req() req: any) {
    const userId = req.user.id;

    return this.activitiesService.seedActivitiesForCurrentBattle(userId);
  }
}