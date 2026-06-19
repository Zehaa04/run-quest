import {
  Controller,
  Get,
  Query,
  UseGuards,
  Req,
  UnauthorizedException,
  InternalServerErrorException,
  NotFoundException,
  Post,
  Delete,
  HttpCode,
  Res, HttpStatus, HttpException
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { StravaService } from './strava.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth-guard';
import {ActivitiesService} from "../../activities/activities.service";
import { BattlesService } from 'src/battles/battles.service';
import { CharactersService } from 'src/characters/characters.service';
import halson from "halson";
import { toResource } from 'src/common/hypermedia';

@Controller('integrations/strava')
export class StravaController {
  constructor(
      private readonly activityService: ActivitiesService,
      private readonly stravaService: StravaService,
      private readonly battlesService: BattlesService,
      private readonly charactersService: CharactersService,
  ) { }

  @Get('authorize')
  @UseGuards(JwtAuthGuard)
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
        self: '/integrations/strava/authorize',
        authorizationUrl: authUrl,
        callback: '/integrations/strava/callback',
      },
    );
  }

  @Get('callback')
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

      return res.redirect(`${frontendUrl}/profile?strava=connected`);
    } catch (error) {
      console.error('Strava OAuth error:', error);
      return res.redirect(`${frontendUrl}/profile?strava=error`);
    }
  }

  @Post('sync-activities')
  @UseGuards(JwtAuthGuard)
  @HttpCode(202)
  async triggerActivitySync(@Req() req: Request) {
    const userId = (req.user as any)?.id;
    if (!userId) throw new UnauthorizedException('User not authenticated');

    const { connected, connectUrl } = await this.stravaService.checkConnection(userId);
    if (!connected) {
      throw new HttpException(
          halson({
            statusCode: HttpStatus.FAILED_DEPENDENCY,
            message: 'No valid Strava connection found. Please reconnect.',
          }).addLink('reconnect', connectUrl!),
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
        self: { href: '/integrations/strava/sync-activities', method: 'POST' },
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

  @Get('athlete')
  @UseGuards(JwtAuthGuard)
  async getAthlete(@Req() req: Request) {
    const userId = (req.user as any)?.id;
    if (!userId) throw new UnauthorizedException('User not authenticated');

    try {
      const athlete = await this.stravaService.getAthlete(userId);
      return { success: true, athlete };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(
          error instanceof Error ? error.message : 'Failed to fetch athlete data'
      );
    }
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  async getStatus(@Req() req: Request) {
    const userId = (req.user as any)?.id;
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }
    return this.stravaService.checkConnection(userId);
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
      throw new NotFoundException('No active Strava connection found');
    }
  }
}