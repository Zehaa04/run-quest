import { 
  Controller, Get, Param, Post, Query, Req, UseGuards, Header, 
  Put, Patch, Body, UnauthorizedException, HttpException, HttpStatus
} from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';
import { GetActivitiesQueryDto } from "./dto/get-activities-query.dto";
import { UpdateActivityDto } from "./dto/update-activity.dto";
import { PatchActivityMetricsDto } from "./dto/patch-activity-metrics.dto";
import { DevOnlyGuard } from "../auth/guards/dev-only.guard";
import { StravaService } from '../integrations/strava/strava.service';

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

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async updateActivity(
    @Req() req: any,
    @Param('id') activityId: string,
    @Body() updateData: UpdateActivityDto,
  ) {
    const userId = req.user.id;

    const updatedLocalActivity = await this.activitiesService.update(
      activityId,
      userId,
      updateData,
    );

    let stravaUpdateResult = null;
    try {
      stravaUpdateResult = await this.stravaService.updateActivityOnStrava(
        userId,
        Number(activityId),
        updateData,
      );
    } catch (error) {
      if (error instanceof HttpException && error.getStatus() === HttpStatus.NOT_FOUND) {
        console.log(`Activity ${activityId} not found on Strava, only updating locally`);
      } else {
        throw error;
      }
    }

    return toResource(
      {
        message: 'Activity updated successfully',
        activity: updatedLocalActivity,
        stravaSynced: stravaUpdateResult !== null,
      },
      {
        self: `/activities/${activityId}`,
        collection: '/activities',
      },
    );
  }

  @Patch(':id/metrics')
  @UseGuards(JwtAuthGuard)
  async updateActivityMetrics(
    @Req() req: any,
    @Param('id') activityId: string,
    @Body() metricsData: PatchActivityMetricsDto,
  ) {
    const userId = req.user.id;

    const updatedActivity = await this.activitiesService.update(
      activityId,
      userId,
      metricsData,
    );

    try {
      const stravaActivity = await this.stravaService.getActivityFromStrava(
        userId,
        Number(activityId),
      );
      if (stravaActivity) {
        const currentDescription = stravaActivity.description || '';
        const note = `\n\n[RunQuest] Metrics updated ${new Date().toLocaleString()}`;
        await this.stravaService.updateActivityOnStrava(userId, Number(activityId), {
          description: currentDescription + note,
        });
      }
    } catch (error) {
      console.log(`Could not update Strava description for activity ${activityId}`);
    }

    return toResource(
      {
        message: 'Activity metrics updated successfully',
        activity: updatedActivity,
        note: 'Strava API does not support updating distance, time, or elevation. Changes are only reflected in our system.',
      },
      {
        self: `/activities/${activityId}/metrics`,
        collection: '/activities',
      },
    );
  }
}