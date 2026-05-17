// src/integrations/strava/strava.controller.ts
import { Controller, Get, Query, Res, HttpStatus, UseGuards, Req } from '@nestjs/common';
import type { Response, Request } from 'express';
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
  async login(@Req() req: Request, @Res() res: Response) {
    const userId = (req.user as any)?.id;
    if (!userId) {
      return res.status(HttpStatus.UNAUTHORIZED).json({
        success: false,
        message: 'User not authenticated'
      });
    }
    const authUrl = this.stravaService.getAuthorizationUrl(userId);
    res.redirect(authUrl);
  }

  @Get('callback')
  async callback(@Query('code') code: string, @Query('state') state: string, @Res() res: Response) {
    try {
      const userId = parseInt(state);
      if (isNaN(userId)) {
        throw new Error('Invalid state parameter');
      }
      
      const result = await this.stravaService.exchangeCodeForTokens(code, userId);
      
      res.json({
        success: true,
        message: 'Successfully connected with Strava',
        athlete: result.tokens.athlete,
        activitiesCount: result.activitiesCount,
      });
    } catch (error) {
      console.error('Strava OAuth error:', error);
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to connect with Strava'
      });
    }
  }

  @Get('activities')
  @UseGuards(JwtAuthGuard)
  async getUserActivities(@Req() req: Request, @Res() res: Response) {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        return res.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'User not authenticated'
        });
      }
      const activities = await this.stravaService.getAthleteActivities(userId);
      res.json({
        success: true,
        activities
      });
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch activities'
      });
    }
  }

  @Get('athlete')
  @UseGuards(JwtAuthGuard)
  async getAthlete(@Req() req: Request, @Res() res: Response) {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        return res.status(HttpStatus.UNAUTHORIZED).json({
          success: false,
          message: 'User not authenticated'
        });
      }
      const athlete = await this.stravaService.getAthlete(userId);
      res.json({
        success: true,
        athlete
      });
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch athlete data'
      });
    }
  }

  @Get('tokens')
  @UseGuards(JwtAuthGuard)
  async getAllTokens(@Res() res: Response) {
    const tokens = await this.stravaTokenService.getAllStravaTokens();
    res.json({
      success: true,
      count: tokens.length,
      tokens: tokens.map(t => ({
        userId: t.userId,
        provider: t.provider,
        expiresAt: t.expiresAt,
        createdAt: t.createdAt
      }))
    });
  }
}