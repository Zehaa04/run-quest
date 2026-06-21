import { Controller, Get, Param, Post, Query, Req, UseGuards, Header } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';
import { GetActivitiesQueryDto } from "./dto/get-activities-query.dto";
import {DevOnlyGuard} from "../auth/guards/dev-only.guard";

@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findAll(
      @Req() req: any,
      @Query() query: GetActivitiesQueryDto,
  ) {
    const userId = req.user.id;

    const { page = 1, limit = 20 } = query;

    const result = await this.activitiesService.findAll(
        userId,
        page,
        limit,
    );

    const totalPages = Math.max(1, Math.ceil(result.total / result.limit));

    return toResource(
        {
          total: result.total,
          page: result.page,
          limit: result.limit,
          _embedded: {
            activities: result.data,
          },
        },
        {
          self: `/activities?page=${result.page}&limit=${result.limit}`,
          next: result.page < totalPages ? `/activities?page=${result.page + 1}&limit=${result.limit}` : undefined,
          prev: result.page > 1 ? `/activities?page=${result.page - 1}&limit=${result.limit}` : undefined,
          stravaSync: { href: '/integrations/strava/synchronizations', method: 'POST' },
        },
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findOne(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;
    const activity = await this.activitiesService.findOne(userId, id);

    return toResource(activity, {
      self: `/activities/${id}`,
      collection: '/activities',
    });
  }

  @Post('seed')
  @UseGuards(JwtAuthGuard, DevOnlyGuard)
  seed(@Req() req: any) {
    const userId = req.user.id;

    return this.activitiesService.seedActivitiesForCurrentBattle(userId);
  }
}