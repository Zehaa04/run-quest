import {HttpException, HttpStatus, Injectable} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { StravaTokenService } from './strava-token.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Activity } from 'src/activities/entity/activity.entity';
import { User } from 'src/auth/entities/user.entity';
import { Repository } from 'typeorm';
import halson from 'halson';

@Injectable()
export class StravaService {
  private readonly clientId = process.env.STRAVA_CLIENT_ID;
  private readonly clientSecret = process.env.STRAVA_CLIENT_SECRET;
  private readonly redirectUri = process.env.STRAVA_REDIRECT_URI;

  constructor(
      private readonly httpService: HttpService,
      private readonly stravaTokenService: StravaTokenService,
      @InjectRepository(Activity) private activityRepository: Repository<Activity>,
      @InjectRepository(User) private userRepository: Repository<User>,
  ) { }

  getAuthorizationUrl(userId: number): string {
    const scope = 'read,activity:read_all,activity:write';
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
      throw new HttpException(
          halson({
            statusCode: HttpStatus.FAILED_DEPENDENCY,
            message: 'No valid Strava connection found. Please reconnect.',
          }).addLink('reconnect', '/integrations/strava/authorization'),
          HttpStatus.FAILED_DEPENDENCY,
      );
    }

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
        throw new HttpException('Strava connection expired. Please reconnect your Strava account.',
            HttpStatus.FAILED_DEPENDENCY);
      }
      throw error;
    }
  }

  private getHeaders(accessToken: string) {
    return {
      headers: { Authorization: `Bearer ${accessToken}` }
    };
  }

  async syncActivities(userId: number) {
    const lastActivity = await this.activityRepository.findOne({
      where: { user: { id: userId } },
      order: { start_date_local: 'DESC' }
    });

    const after = lastActivity ? Math.floor(lastActivity.start_date_local.getTime() / 1000) : 0;

    let newRuns = await this.getAthleteActivities(userId, Infinity, after);
    newRuns = newRuns.map(run => ({
      ...run,
      user: {id: userId},
    }));

    if (newRuns.length > 0) {
      await this.activityRepository.save(newRuns);
    }

    return {
      newRunsCount: newRuns.length,
      newRuns: newRuns,
    };
  }

  async getAthleteActivities(userId: number, limit: number = Infinity, after: number = 0): Promise<any[]> {
    return this.makeAuthenticatedRequest(userId, async (accessToken) => {
      const allFormattedRuns: any[] = [];
      let page = 1;
      const perPage = 200;
      let keepFetching = true;

      while (keepFetching) {
        const response = await firstValueFrom(
            this.httpService.get('https://www.strava.com/api/v3/athlete/activities', {
              ...this.getHeaders(accessToken),
              params: { page, per_page: perPage, after: after }
            })
        );

        const activities = response.data;

        if (!activities || activities.length === 0) {
          break;
        }

        const runs = activities.filter((activity: any) => activity.type === 'Run');

        const formattedRuns = runs.map((run: any) => ({
          id: run.id,
          name: run.name ?? 'Unbenannter Lauf',
          distance: run.distance ?? 0,
          moving_time: run.moving_time ?? 0,
          total_elevation_gain: run.total_elevation_gain ?? 0,
          athlete_count: run.athlete_count ?? 1,
          start_date_local: run.start_date_local ? new Date(run.start_date_local) : new Date(),
          average_speed: run.average_speed ?? 0,
          max_speed: run.max_speed ?? 0,
          average_cadence: run.average_cadence ?? null,
          average_heartrate: run.average_heartrate ?? null,
          max_heartrate: run.max_heartrate ?? null,
        }));

        allFormattedRuns.push(...formattedRuns);

        if (allFormattedRuns.length >= limit) {
          allFormattedRuns.length = limit;
          keepFetching = false;
        } else if (activities.length < perPage) {
          keepFetching = false;
        } else {
          page++;
        }
      }

      return allFormattedRuns;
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

  async checkConnection(userId: number): Promise<{ connected: boolean; connectUrl?: string }> {
    const { accessToken, refreshToken } = await this.stravaTokenService.getStravaTokens(userId);
    const connected = Boolean(accessToken || refreshToken);

    if (connected) {
      return { connected: true };
    }

    return { connected: false, connectUrl: this.getAuthorizationUrl(userId) };
  }

  async disconnect(userId: number): Promise<boolean> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    const hadRefreshToken = await this.stravaTokenService.deleteStravaToken(userId);
    const hadStravaId = Boolean(user?.strava_id);

    if (!hadRefreshToken && !hadStravaId) {
      return false;
    }

    await this.activityRepository.delete({ user: { id: userId } });

    if (user) {
      user.strava_id = null;
      user.athlete_level = 0;
      await this.userRepository.save(user);
    }

    return true;
  }

  async updateActivityOnStrava(userId: number, activityId: number, updateData: {
    name?: string;
    description?: string;
    type?: string;
    private?: boolean;
    gear_id?: string;
  }): Promise<any> {
    return this.makeAuthenticatedRequest(userId, async (accessToken) => {
      try {
        const response = await firstValueFrom(
            this.httpService.put(
                `https://www.strava.com/api/v3/activities/${activityId}`,
                updateData,
                this.getHeaders(accessToken)
            )
        );
        return response.data;
      } catch (error) {
        const axiosError = error as AxiosError;
        const errorData = axiosError.response?.data as any;
        const errorMessage = errorData?.message || axiosError.message || 'Unknown error';
        
        console.error(`Failed to update activity ${activityId} on Strava:`, errorData || axiosError.message);
        
        if (axiosError.response?.status === 403) {
          throw new HttpException(
            'Not authorized to update this activity on Strava. Please ensure you have the required permissions.',
            HttpStatus.FORBIDDEN
          );
        }
        
        if (axiosError.response?.status === 404) {
          throw new HttpException(
            `Activity ${activityId} not found on Strava`,
            HttpStatus.NOT_FOUND
          );
        }
        
        throw new HttpException(
          `Failed to update activity on Strava: ${errorMessage}`,
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }
    });
  }

  async updateActivityLocally(activityId: number | string, userId: number, updateData: any): Promise<any> {
    const activity = await this.activityRepository.findOne({
      where: { 
        id: String(activityId), 
        user: { id: userId } 
      }
    });

    if (!activity) {
      throw new HttpException('Activity not found', HttpStatus.NOT_FOUND);
    }

    Object.assign(activity, updateData);
    
    if (updateData.distance !== undefined || updateData.moving_time !== undefined) {
      const newDistance = updateData.distance ?? activity.distance;
      const newMovingTime = updateData.moving_time ?? activity.moving_time;
      activity.average_speed = newMovingTime > 0 ? newDistance / newMovingTime : 0;
    }

    return this.activityRepository.save(activity);
  }
  
  async getActivityFromStrava(userId: number, activityId: number): Promise<any> {
    return this.makeAuthenticatedRequest(userId, async (accessToken) => {
      try {
        const response = await firstValueFrom(
            this.httpService.get(
                `https://www.strava.com/api/v3/activities/${activityId}`,
                this.getHeaders(accessToken)
            )
        );
        return response.data;
      } catch (error) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 404) {
          throw new HttpException(
            `Activity ${activityId} not found on Strava`,
            HttpStatus.NOT_FOUND
          );
        }
        throw error;
      }
    });
  }
}