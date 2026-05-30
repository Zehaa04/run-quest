import { Controller, Get, Query, HttpStatus, UseGuards, Req, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import type { Request } from 'express';
import { StravaService } from './strava.service';
import { StravaTokenService } from './strava-token.service';
import { JwtAuthGuard } from '../../auth/jwt-auth-guard';
import { Activity } from 'src/activities/entity/activity.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/auth/user.entity';

@Controller('strava-connect')
export class StravaController {
  constructor(
    private readonly stravaService: StravaService,
    private readonly stravaTokenService: StravaTokenService,
    @InjectRepository(Activity) private activityRepository: Repository<Activity>,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) { }

  @Get('login')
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

  @Get('sync')
  @UseGuards(JwtAuthGuard)
  async syncActivities(@Req() req: Request) {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        throw new UnauthorizedException('User not authenticated');
      }
      const result = await this.stravaService.syncActivities(userId);

      const activities = await this.activityRepository.find({
        where: { user: { id: userId } },
        order: { start_date_local: 'DESC' },
        take: 10,
      });

      const athlete_level = await this.stravaService.calculateAthleteLevel(activities);

      await this.userRepository.update(userId, { athlete_level: athlete_level.score });

      return {
        athlete_level,
        result,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Failed to sync activities'
      );
    }
  }

  @Get('athlete-level')
  @UseGuards(JwtAuthGuard)
  async calculateAthleteLevel(@Req() req: Request) {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        throw new UnauthorizedException('User not authenticated');
      }

      const activities = await this.activityRepository.find({
        where: { user: { id: userId } },
        order: { start_date_local: 'DESC' },
        take: 5,
      });

      const athlete_level = await this.stravaService.calculateAthleteLevel(activities);

      return { athlete_level };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Failed to calculate athlete-level'
      );
    }
  }

  @Get('activities')
  @UseGuards(JwtAuthGuard)
  async getUserActivities(@Req() req: Request) {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        throw new UnauthorizedException('User not authenticated');
      }
      const activities = await this.stravaService.getAthleteActivities(userId);

      return {
        success: true,
        activities
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Failed to fetch activities'
      );
    }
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

  @Get('tokens')
  @UseGuards(JwtAuthGuard)
  async getAllTokens() {
    const tokens = await this.stravaTokenService.getAllStravaTokens();
    return {
      success: true,
      count: tokens.length,
      tokens: tokens.map(t => ({
        userId: t.user.id,
        provider: t.provider,
        expiresAt: t.expires_at,
        createdAt: t.created_at
      }))
    };
  }
}