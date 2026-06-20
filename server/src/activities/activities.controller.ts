import {Controller, Get, Param, Post, Query, Req, UseGuards} from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import {JwtAuthGuard} from '../auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';

@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(
      @Req() req: any,
      @Query('page') page?: string,
      @Query('limit') limit?: string,
  ) {
    const userId = req.user.id;
    const result = await this.activitiesService.findAll(
        userId,
        page ? parseInt(page, 10) : undefined,
        limit ? parseInt(limit, 10) : undefined,
    );
    const totalPages = Math.max(1, Math.ceil(result.total / result.limit));

    return toResource(
      {
        ...result,
        data: result.data,
      },
      {
        self: `/activities?page=${result.page}&limit=${result.limit}`,
        next: result.page < totalPages ? `/activities?page=${result.page + 1}&limit=${result.limit}` : undefined,
        prev: result.page > 1 ? `/activities?page=${result.page - 1}&limit=${result.limit}` : undefined,
        stravaSync: { href: '/integrations/strava/sync-activities', method: 'POST' },
      },
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;
    const activity = await this.activitiesService.findOne(userId, id);

    return activity;
  }

  @Post('seed')
  @UseGuards(JwtAuthGuard)
  seed(@Req() req: any) {
    const userId = req.user.id;

    return this.activitiesService.seedActivitiesForCurrentBattle(userId);
  }


}
