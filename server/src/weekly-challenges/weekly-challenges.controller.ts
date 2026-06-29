import { Controller, Get, Header, HttpCode, Param, ParseIntPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';
import { GetWeeklyChallengeDto } from './dto/get-weekly-challenge.dto';
import { WeeklyChallenge } from './entities/weekly-challenge.entity';
import { WeeklyChallengesService } from './weekly-challenges.service';

interface AuthenticatedRequest {
  user: {
    id: number;
  };
}

@Controller('weekly_challenges')
export class WeeklyChallengesController {
  constructor(
    private readonly weeklyChallengesService: WeeklyChallengesService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findCurrent(@Req() req: AuthenticatedRequest): Promise<GetWeeklyChallengeDto> {
    const challenge = await this.weeklyChallengesService.findCurrent(req.user.id);

    return this.toWeeklyChallengeResource(challenge);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findRecent(
    @Req() req: AuthenticatedRequest,
    @Query('page') page = '1',
    @Query('limit') limit = '5',
  ) {
    const result = await this.weeklyChallengesService.findRecent(
      req.user.id,
      Number(page),
      Number(limit),
    );

    return {
      weekly_challenges: result.items.map((challenge) => this.toWeeklyChallengeResource(challenge)),
      page: result.page,
      limit: result.limit,
      total: result.total,
      total_pages: Math.max(1, Math.ceil(result.total / result.limit)),
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ): Promise<GetWeeklyChallengeDto> {
    const challenge = await this.weeklyChallengesService.findOne(req.user.id, id);

    return this.toWeeklyChallengeResource(challenge);
  }

  @Get(':id/status')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async getWeeklyChallengeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    const challenge = await this.weeklyChallengesService.findOne(req.user.id, id);
    const canFinish = this.canFinish(challenge);

    return toResource(
      {
        canFinish,
        finished: challenge.finished,
        progression: challenge.progression,
        target_battles: challenge.target_battles,
        completed_battles: challenge.completed_battles,
      },
      {
        self: '/weekly_challenges/' + challenge.id + '/status',
        weeklyChallenge: '/weekly_challenges/' + challenge.id,
        current: '/weekly_challenges',
        finish: canFinish
          ? { href: '/weekly_challenges/' + challenge.id + '/finish', method: 'POST' }
          : undefined,
      },
    );
  }

  @Post(':id/finish')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  @HttpCode(200)
  async finish(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ): Promise<GetWeeklyChallengeDto> {
    const challenge = await this.weeklyChallengesService.finish(req.user.id, id);

    return this.toWeeklyChallengeResource(challenge);
  }

  private toWeeklyChallengeResource(challenge: WeeklyChallenge): GetWeeklyChallengeDto {
    const resource = {
      id: challenge.id,
      week_start: challenge.week_start,
      week_end: challenge.week_end,
      description: challenge.description,
      category: challenge.category,
      progression: challenge.progression,
      target_battles: challenge.target_battles,
      completed_battles: challenge.completed_battles,
      finished: challenge.finished,
      finished_at: challenge.finished_at,
      used_activity_id: challenge.used_activity_id,
      used_activity_name: challenge.used_activity_name,
      used_activity_date: challenge.used_activity_date,
      used_activity_value: challenge.used_activity_value,
      athlete_count: challenge.athlete_count,
      start_date_local: challenge.start_date_local,
      distance: challenge.distance,
      moving_time: challenge.moving_time,
      total_elevation_gain: challenge.total_elevation_gain,
      average_speed: challenge.average_speed,
      max_speed: challenge.max_speed,
      average_cadence: challenge.average_cadence,
      average_heartrate: challenge.average_heartrate,
      max_heartrate: challenge.max_heartrate,
      created_at: challenge.created_at,
      updated_at: challenge.updated_at,
    };

    return toResource(resource, {
      self: '/weekly_challenges/' + challenge.id,
      current: '/weekly_challenges',
      status: '/weekly_challenges/' + challenge.id + '/status',
      finish: this.canFinish(challenge)
        ? { href: '/weekly_challenges/' + challenge.id + '/finish', method: 'POST' }
        : undefined,
    }) as GetWeeklyChallengeDto;
  }

  private canFinish(challenge: WeeklyChallenge): boolean {
    return !challenge.finished && challenge.completed_battles >= challenge.target_battles;
  }
}
