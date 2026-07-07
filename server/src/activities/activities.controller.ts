import {
  Controller, Get, Param, Post, Query, Req, UseGuards, Header, Patch, Body, HttpException, Res
} from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';
import { GetActivitiesQueryDto } from "./dto/get-activities-query.dto";
import { PatchActivityDto } from "./dto/patch-activity.dto";
import { PatchActivityMetricsDto } from "./dto/patch-activity-metrics.dto";
import { DevOnlyGuard } from "../auth/guards/dev-only.guard";
import { StravaService } from '../integrations/strava/strava.service';
import type { Response } from 'express';

@Controller('activities')
export class ActivitiesController {
  constructor(
    private readonly activitiesService: ActivitiesService,
    private readonly stravaService: StravaService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findAll(
    @Req() req: any,
    @Query() query: GetActivitiesQueryDto,
  ) {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = query;

    const result = await this.activitiesService.findAll(userId, page, limit);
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
        self: `/v1/activities?page=${result.page}&limit=${result.limit}`,
        next: result.page < totalPages ? `/v1/activities?page=${result.page + 1}&limit=${result.limit}` : undefined,
        prev: result.page > 1 ? `/v1/activities?page=${result.page - 1}&limit=${result.limit}` : undefined,
        stravaSync: { href: '/v1/integrations/synchronizations', method: 'POST' },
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
      self: `/v1/activities/${id}`,
      collection: '/v1/activities',
    });
  }

  @Post('seed')
  @UseGuards(JwtAuthGuard, DevOnlyGuard)
  seed(@Req() req: any) {
    const userId = req.user.id;
    return this.activitiesService.seedActivitiesForCurrentBattle(userId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateActivity(
      @Req() req: any,
      @Param('id') activityId: string,
      @Body() updateData: PatchActivityDto,
      @Res({ passthrough: true }) res: Response,
  ) {
    const userId = req.user.id;

    const activity = await this.activitiesService.update(activityId, userId, updateData);

    let syncFailed = false;
    try {
      await this.stravaService.updateActivityOnStrava(userId, Number(activityId), {
        name: updateData.name,
        description: updateData.description,
        type: updateData.type,
        private: updateData.private,
        gear_id: updateData.gear_id,
      });
    } catch (error) {
      syncFailed = true;
      console.error(`Strava sync failed for activity ${activityId}:`, error);
      const status = error instanceof HttpException ? error.getStatus() : 502;
      res.setHeader('X-Provider-Sync-Error', String(status));
    }
    res.setHeader('X-Provider-Sync', syncFailed ? 'failed' : 'ok');

    return toResource(activity, {
      self: `/v1/activities/${activityId}`,
      collection: '/v1/activities',
    });
  }

  @Patch(':id/metrics')
  @UseGuards(JwtAuthGuard)
  async updateActivityMetrics(
      @Req() req: any,
      @Param('id') activityId: string,
      @Body() metricsData: PatchActivityMetricsDto,
      @Res({ passthrough: true }) res: Response,
  ) {
    const userId = req.user.id;

    const activity = await this.activitiesService.update(activityId, userId, metricsData);

    let noteSync: 'ok' | 'failed' | 'skipped' = 'skipped';
    try {
      const stravaActivity = await this.stravaService.getActivityFromStrava(userId, Number(activityId));
      if (stravaActivity) {
        const note = `\n\n[RunQuest] Metrics updated ${new Date().toLocaleString()}`;
        await this.stravaService.updateActivityOnStrava(userId, Number(activityId), {
          description: (stravaActivity.description || '') + note,
        });
        noteSync = 'ok';
      }
    } catch (error) {
      noteSync = 'failed';
      console.error(`Could not update Strava note for activity ${activityId}:`, error);
    }
    res.setHeader('X-Provider-Sync', noteSync);

    return toResource(activity, {
      self: `/v1/activities/${activityId}/metrics`,
      collection: '/v1/activities',
    });
  }
}