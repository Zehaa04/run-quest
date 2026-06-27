import {
  Controller,
  Get,
  Query,
  UseGuards,
  Req,
  UnauthorizedException,
  Post,
  Delete,
  Put,
  Patch,
  Param,
  HttpCode,
  Body,
  Res, HttpStatus, HttpException, Header, ConflictException
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { StravaService } from './strava.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth-guard';
import {ActivitiesService} from "../../activities/activities.service";
import { BattlesService } from 'src/battles/battles.service';
import { CharactersService } from 'src/characters/characters.service';
import { toResource } from 'src/common/hypermedia';

@Controller('integrations')
export class StravaController {
  constructor(
      private readonly activityService: ActivitiesService,
      private readonly stravaService: StravaService,
      private readonly battlesService: BattlesService,
      private readonly charactersService: CharactersService,
  ) { }

  @Get('authorization')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async login(@Req() req: Request) {
    const userId = (req.user as any)?.id;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    const authUrl = this.stravaService.getAuthorizationUrl(userId);

    return toResource(
      {
        authorizationUrl: authUrl,
      },
      {
        self: '/integrations/authorization',
        authorizationUrl: authUrl,
        callback: '/integrations/callback',
      },
    );
  }

  @Get('callback')
  @Header('Cache-Control', 'no-store')
  async callback(
      @Query('code') code: string,
      @Query('state') state: string,
      @Res() res: Response,
  ) {
    const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';

    try {
      const userId = parseInt(state);
      if (isNaN(userId)) {
        throw new Error('Invalid state parameter');
      }

      await this.stravaService.exchangeCodeForTokens(code, userId);

      return res.redirect(`${frontendUrl}/profile?integration_response=connected`);
    } catch (error) {
      console.error('Strava OAuth error:', error);
      return res.redirect(`${frontendUrl}/profile?integration_response=error`);
    }
  }

  @Post('synchronizations')
  @UseGuards(JwtAuthGuard)
  @HttpCode(202)
  async triggerActivitySync(@Req() req: Request) {
    const userId = (req.user as any)?.id;
    if (!userId) throw new UnauthorizedException('User not authenticated');

    const { connected, connectUrl } = await this.stravaService.checkConnection(userId);
    if (!connected) {
      throw new HttpException(
          toResource(
              { statusCode: HttpStatus.FAILED_DEPENDENCY, message: 'No valid Strava connection found. Please reconnect.' },
              { reconnect: connectUrl! },
          ),
          HttpStatus.FAILED_DEPENDENCY,
      );
    }

    const characters = await this.charactersService.findAll(userId);
    const activeCharacter = characters.find((character: any) => character.active);

    this.runSync(userId).catch(err => {
      console.error(`Sync failed for user ${userId}:`, err);
    });

    return toResource(
      { message: 'Sync started. Check activities list later.' },
      {
        self: { href: '/integrations/synchronizations', method: 'POST' },
        activities: '/activities',
        character: activeCharacter ? '/characters/' + activeCharacter.id : '/characters',
      },
    );
  }

  private async runSync(userId: number) {
    await this.stravaService.syncActivities(userId);
    await this.activityService.updateAthleteLevel(userId);
    await this.battlesService.recalculateProgression(userId);
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async getStatus(@Req() req: Request) {
    const userId = (req.user as any)?.id;
    if (!userId) throw new UnauthorizedException('User not authenticated');

    const status = await this.stravaService.checkConnection(userId);

    return toResource(status, {
      self: '/integrations/status',
      authorize: !status.connected ? { href: '/integrations/authorization', method: 'GET' } : undefined,
      disconnect: status.connected ? { href: '/integrations', method: 'DELETE' } : undefined,
    });
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  async disconnect(@Req() req: Request) {
    const userId = (req.user as any)?.id;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const disconnected = await this.stravaService.disconnect(userId);

    if (!disconnected) {
      throw new ConflictException('No active Strava connection found');
    }
  }

  @Put('activities/:activityId')
  @UseGuards(JwtAuthGuard)
  async updateActivity(
    @Req() req: Request,
    @Param('activityId') activityId: number,
    @Body() updateData: {
      name?: string;
      description?: string;
      type?: string;
      private?: boolean;
      gear_id?: string;
    }
  ) {
    const userId = (req.user as any)?.id;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const updatedLocalActivity = await this.stravaService.updateActivityLocally(activityId, userId, updateData);

    let stravaUpdateResult = null;
    try {
      stravaUpdateResult = await this.stravaService.updateActivityOnStrava(userId, activityId, updateData);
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
        self: `/integrations/activities/${activityId}`,
        activity: `/activities/${activityId}`,
      },
    );
  }

  @Patch('activities/:activityId/metrics')
  @UseGuards(JwtAuthGuard)
  async updateActivityMetrics(
    @Req() req: Request,
    @Param('activityId') activityId: number,
    @Body() metricsData: {
      distance?: number;
      moving_time?: number;
      total_elevation_gain?: number;
    }
  ) {
    const userId = (req.user as any)?.id;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const updatedActivity = await this.stravaService.updateActivityLocally(activityId, userId, metricsData);

    try {
      const stravaActivity = await this.stravaService.getActivityFromStrava(userId, activityId);
      if (stravaActivity) {
        const currentDescription = stravaActivity.description || '';
        const note = `\n\n[RunQuest] Metrics updated ${new Date().toLocaleString()}`;
        await this.stravaService.updateActivityOnStrava(userId, activityId, {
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
        self: `/integrations/activities/${activityId}/metrics`,
        activity: `/activities/${activityId}`,
      },
    );
  }
}