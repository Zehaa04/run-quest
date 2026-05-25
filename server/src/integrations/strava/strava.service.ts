import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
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

  private async getValidAccessToken(userId: number): Promise<string> {
    const { accessToken, refreshToken } = await this.stravaTokenService.getStravaTokens(userId);
    
    if (accessToken) {
      return accessToken;
    }
    
    if (!refreshToken) {
      throw new Error('No valid Strava connection found. Please reconnect.');
    }
    
    console.log(`Refreshing access token for user ${userId}`);
    
    const response = await firstValueFrom(
      this.httpService.post('https://www.strava.com/oauth/token', {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token'
      })
    );

    const newTokens = response.data;
    
    await this.stravaTokenService.updateRefreshToken(
      userId,
      newTokens.refresh_token,
      newTokens.expires_in
    );
    
    await this.stravaTokenService.updateAccessTokenInCache(
      userId,
      newTokens.access_token,
      newTokens.expires_in
    );
    
    return newTokens.access_token;
  }

  private async makeAuthenticatedRequest<T>(
    userId: number,
    requestFn: (accessToken: string) => Promise<T>
  ): Promise<T> {
    try {
      const accessToken = await this.getValidAccessToken(userId);
      return await requestFn(accessToken);
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.status === 401) {
        console.log(`Authentication failed for user ${userId}, need to reconnect`);
        throw new Error('Strava connection expired. Please reconnect your Strava account.');
      }
      throw error;
    }
  }

  private getHeaders(accessToken: string) {
    return {
      headers: { Authorization: `Bearer ${accessToken}` }
    };
  }

  async getAthleteActivities(userId: number, page = 1, perPage = 30): Promise<any[]> {
    return this.makeAuthenticatedRequest(userId, async (accessToken) => {
      const activities = await firstValueFrom(
        this.httpService.get('https://www.strava.com/api/v3/athlete/activities', {
          ...this.getHeaders(accessToken),
          params: { page, per_page: perPage }
        })
      );
      
      // Filter runs and format data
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
    });
  }

  async getAthlete(userId: number): Promise<any> {
    return this.makeAuthenticatedRequest(userId, async (accessToken) => {
      const athlete = await firstValueFrom(
        this.httpService.get('https://www.strava.com/api/v3/athlete', {
          ...this.getHeaders(accessToken)
        })
      );
      return athlete.data;
    });
  }

  async getActivityById(userId: number, activityId: number): Promise<any> {
    return this.makeAuthenticatedRequest(userId, async (accessToken) => {
      const activity = await firstValueFrom(
        this.httpService.get(`https://www.strava.com/api/v3/activities/${activityId}`, {
          ...this.getHeaders(accessToken)
        })
      );
      return activity.data;
    });
  }

  async getActivityStats(userId: number, athleteId: number): Promise<any> {
    return this.makeAuthenticatedRequest(userId, async (accessToken) => {
      const stats = await firstValueFrom(
        this.httpService.get(`https://www.strava.com/api/v3/athletes/${athleteId}/stats`, {
          ...this.getHeaders(accessToken)
        })
      );
      return stats.data;
    });
  }

  async checkConnection(userId: number): Promise<boolean> {
    return this.stravaTokenService.isStravaConnected(userId);
  }
}