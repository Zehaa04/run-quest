import {
  Controller,
  Get,
  Query,
  UseGuards,
  Req,
  UnauthorizedException,
  InternalServerErrorException,
  Post, HttpCode
} from '@nestjs/common';
import type { Request } from 'express';
import { StravaService } from './strava.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth-guard';
import {ActivitiesService} from "../../activities/activities.service";

@Controller('integrations/strava')
export class StravaController {
  constructor(
      private readonly activityService: ActivitiesService,
      private readonly stravaService: StravaService,
  ) { }

  @Get('authorize')
  @UseGuards(JwtAuthGuard)
  async login(@Req() req: Request) {
    const userId = (req.user as any)?.id;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    const authUrl = this.stravaService.getAuthorizationUrl(userId);
    return { url: authUrl };
  }

  @Get('callback')
  async callback(@Query('code') code: string, @Query('state') state: string) {
    try {
      const userId = parseInt(state);
      if (isNaN(userId)) {
        throw new Error('Invalid state parameter');
      }

      const result = await this.stravaService.exchangeCodeForTokens(code, userId);

      return {
        success: true,
        message: 'Successfully connected with Strava',
        athlete: result.tokens.athlete,
        activitiesCount: result.activitiesCount,
      };
    } catch (error) {
      console.error('Strava OAuth error:', error);
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Failed to connect with Strava'
      );
    }
  }

  @Post('sync-activities')
  @UseGuards(JwtAuthGuard)
  @HttpCode(202)
  async triggerActivitySync(@Req() req: Request) {
    const userId = (req.user as any)?.id;

    if (!userId) throw new UnauthorizedException('User not authenticated');

    this.runSync(userId).catch(err => {
      console.error(`Sync failed for user ${userId}:`, err);
    });

    return { message: 'Sync started. Check activities list later.' };
  }

  private async runSync(userId: number) {
    await this.stravaService.syncActivities(userId);
    await this.activityService.updateAthleteLevel(userId);
  }

  @Get('athlete')
  @UseGuards(JwtAuthGuard)
  async getAthlete(@Req() req: Request) {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        throw new UnauthorizedException('User not authenticated');
      }
      const athlete = await this.stravaService.getAthlete(userId);
      return {
        success: true,
        athlete
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Failed to fetch athlete data'
      );
    }
  }
}