// src/integrations/strava/strava.service.ts
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { StravaTokenService } from './strava-token.service';

@Injectable()
export class StravaService {
  private readonly clientId = process.env.STRAVA_CLIENT_ID;
  private readonly clientSecret = process.env.STRAVA_CLIENT_SECRET;
  private readonly redirectUri = process.env.STRAVA_REDIRECT_URI;

  constructor(
    private readonly httpService: HttpService,
    private readonly stravaTokenService: StravaTokenService,
  ) {}

  getAuthorizationUrl(userId: number): string {
    const scope = 'read,activity:read_all';
    return `https://www.strava.com/oauth/authorize?client_id=${this.clientId}&redirect_uri=${this.redirectUri}&response_type=code&scope=${scope}&state=${userId}&approval_prompt=auto`;
  }

  async exchangeCodeForTokens(code: string, userId: number): Promise<any> {
    const tokenResponse = await firstValueFrom(
      this.httpService.post('https://www.strava.com/oauth/token', {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code: code,
        grant_type: 'authorization_code'
      })
    );

    const tokens = tokenResponse.data;
    
    const { user, token } = await this.stravaTokenService.saveStravaToken(tokens, userId);
    
    let activities: any[] = [];
    try {
      activities = await this.getAthleteActivities(userId);
    } catch (error) {
      console.error('Could not fetch initial activities:', error);
    }
    
    return {
      tokens,
      user,
      token,
      activitiesCount: activities.length
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<any> {
    const response = await firstValueFrom(
      this.httpService.post('https://www.strava.com/oauth/token', {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token'
      })
    );

    return response.data;
  }

  async getAthleteActivities(userId: number, page = 1, perPage = 30): Promise<any[]> {
    const metadata = await this.stravaTokenService.getStravaMetadata(userId);
    if (!metadata) {
      throw new Error('User not authenticated with Strava');
    }

    let accessToken = metadata.accessToken;
    
    const isValid = await this.stravaTokenService.isTokenValid(userId);
    if (!isValid) {
      const tokenRecord = await this.stravaTokenService.getRefreshToken(userId);
      if (!tokenRecord) {
        throw new Error('No refresh token found');
      }
      
      console.warn('Token refresh needed - implement with proper refresh token storage');
    }

    const activities = await firstValueFrom(
      this.httpService.get('https://www.strava.com/api/v3/athlete/activities', {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { page, per_page: perPage }
      })
    );

    const runs = activities.data.filter((activity: any) => activity.type === 'Run');

    const formattedRuns = runs.map((run: any) => ({
      id: run.id,
      name: run.name, 
      start_date_local: run.start_date_local,
      distance: run.distance, 
      moving_time: run.moving_time,
      total_elevation_gain: run.total_elevation_gain,
      athlete_count: run.athlete_count,
      average_speed: run.average_speed,
      max_speed: run.max_speed,
      average_cadence: run.average_cadence,
      has_heartrate: run.has_heartrate,
      average_heartrate: run.average_heartrate,
      max_heartrate: run.max_heartrate,
    }));

    return formattedRuns;
  }

  async getAthlete(userId: number): Promise<any> {
    const metadata = await this.stravaTokenService.getStravaMetadata(userId);
    if (!metadata) {
      throw new Error('User not authenticated with Strava');
    }

    const athlete = await firstValueFrom(
      this.httpService.get('https://www.strava.com/api/v3/athlete', {
        headers: { Authorization: `Bearer ${metadata.accessToken}` }
      })
    );

    return athlete.data;
  }
}