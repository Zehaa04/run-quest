import { Controller, Get, Query, HttpStatus, UseGuards, Req, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import type { Request } from 'express';
import { StravaService } from './strava.service';
import { StravaTokenService } from './strava-token.service';
import { JwtAuthGuard } from '../../auth/jwt-auth-guard';

@Controller('strava-connect')
export class StravaController {
  constructor(
    private readonly stravaService: StravaService,
    private readonly stravaTokenService: StravaTokenService,
  ) {}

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
        userId: t.userId,
        provider: t.provider,
        expiresAt: t.expiresAt,
        createdAt: t.createdAt
      }))
    };
  }
}