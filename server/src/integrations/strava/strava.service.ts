import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { StravaTokenService } from './strava-token.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Activity } from 'src/activities/entity/activity.entity';
import { Repository } from 'typeorm';

@Injectable()
export class StravaService {
  private readonly clientId = process.env.STRAVA_CLIENT_ID;
  private readonly clientSecret = process.env.STRAVA_CLIENT_SECRET;
  private readonly redirectUri = process.env.STRAVA_REDIRECT_URI;

  constructor(
    private readonly httpService: HttpService,
    private readonly stravaTokenService: StravaTokenService,
    @InjectRepository(Activity) private activityRepository: Repository<Activity>,
  ) { }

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
      console.log(newRuns.length);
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
          start_date_local: run.start_date_local ? new Date(run.start_date_local) : new Date(),
          distance: run.distance ?? 0,
          moving_time: run.moving_time ?? 0,
          total_elevation_gain: run.total_elevation_gain ?? 0,
          athlete_count: run.athlete_count ?? 1,
          average_speed: run.average_speed ?? 0,
          max_speed: run.max_speed ?? 0,

          average_cadence: run.average_cadence ?? null,
          has_heartrate: run.has_heartrate ?? false,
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

  async calculateAthleteLevel(runs: any[]): Promise<{ score: number; label: string; }> {
    if (!runs || runs.length === 0) {
      return { score: 0, label: "Beginner" };
    }

    const sortedRuns = [...runs]
      .sort((a, b) => new Date(b.start_date_local).getTime() - new Date(a.start_date_local).getTime())
      .slice(0, 10);

    let totalScore = 0;

    for (const run of sortedRuns) {
      const paceScore = Math.min(100, (run.average_speed / 5.0) * 100);
      const distScore = Math.min(100, (run.distance / 20000) * 100);
      const runScore = (paceScore + distScore) / 2;
      totalScore += runScore;
    }

    const finalScore = Math.round(totalScore / sortedRuns.length);

    let label = "Beginner";
    if (finalScore > 25) label = "Casual Runner";
    if (finalScore > 50) label = "Advanced";
    if (finalScore > 75) label = "Expert";

    return { score: finalScore, label };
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