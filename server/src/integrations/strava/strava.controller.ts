import {
  Controller,
  Get,
  Query,
  UseGuards,
  Req,
  UnauthorizedException,
  Post,
  Delete,
  HttpCode,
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
        self: '/v1/integrations/authorization',
        authorizationUrl: authUrl,
        callback: '/v1/integrations/callback',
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
        self: { href: '/v1/integrations/synchronizations', method: 'POST' },
        activities: '/v1/activities',
        character: activeCharacter ? '/v1/characters/' + activeCharacter.id : '/v1/characters',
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
      self: '/v1/integrations/status',
      authorize: !status.connected ? { href: '/v1/integrations/authorization', method: 'GET' } : undefined,
      disconnect: status.connected ? { href: '/v1/integrations', method: 'DELETE' } : undefined,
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
}