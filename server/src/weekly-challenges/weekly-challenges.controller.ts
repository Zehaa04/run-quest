import {
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import * as express from 'express';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';
import { GetWeeklyChallengesQueryDto } from './dto/get-weekly-challenges-query.dto';
import { WeeklyChallengeResource } from './dto/weekly-challenge-resource.interface';
import { WeeklyChallenge } from './entities/weekly-challenge.entity';
import { WeeklyChallengesService } from './weekly-challenges.service';

interface AuthenticatedRequest {
  user: {
    id: number;
  };
}

@Controller('weekly-challenges')
export class WeeklyChallengesController {
  constructor(
    private readonly weeklyChallengesService: WeeklyChallengesService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findCurrent(
    @Req() req: AuthenticatedRequest,
  ): Promise<WeeklyChallengeResource> {
    const challenge = await this.weeklyChallengesService.findCurrent(
      req.user.id,
    );

    return this.toWeeklyChallengeResource(challenge);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async createCurrent(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<WeeklyChallengeResource> {
    const challenge = await this.weeklyChallengesService.createCurrent(
      req.user.id,
    );

    res.setHeader('Location', `/v1/weekly-challenges/${challenge.id}`);

    return this.toWeeklyChallengeResource(challenge);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findRecent(
    @Req() req: AuthenticatedRequest,
    @Query() query: GetWeeklyChallengesQueryDto,
  ) {
    const { page = 1, limit = 5 } = query;
    const result = await this.weeklyChallengesService.findRecent(
      req.user.id,
      page,
      limit,
    );

    const totalPages = Math.max(1, Math.ceil(result.total / result.limit));

    return toResource(
      {
        total: result.total,
        page: result.page,
        limit: result.limit,
        total_pages: totalPages,
        _embedded: {
          weekly_challenges: result.items.map((challenge) =>
            this.toWeeklyChallengeResource(challenge),
          ),
        },
      },
      {
        self:
          '/v1/weekly-challenges/history?page=' +
          result.page +
          '&limit=' +
          result.limit,
        next:
          result.page < totalPages
            ? '/v1/weekly-challenges/history?page=' +
              (result.page + 1) +
              '&limit=' +
              result.limit
            : undefined,
        prev:
          result.page > 1
            ? '/v1/weekly-challenges/history?page=' +
              (result.page - 1) +
              '&limit=' +
              result.limit
            : undefined,
        current: '/v1/weekly-challenges',
        create: { href: '/v1/weekly-challenges', method: 'POST' },
      },
    );
  }

  @Get('summary')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async getSummary(@Req() req: AuthenticatedRequest) {
    const finishedCount =
      await this.weeklyChallengesService.countFinishedWeeklyChallenges(
        req.user.id,
      );

    return toResource(
      {
        finished_count: finishedCount,
      },
      {
        self: '/v1/weekly-challenges/summary',
        current: '/v1/weekly-challenges',
        history: '/v1/weekly-challenges/history',
      },
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ): Promise<WeeklyChallengeResource> {
    const challenge = await this.weeklyChallengesService.findOne(
      req.user.id,
      id,
    );

    return this.toWeeklyChallengeResource(challenge);
  }

  @Get(':id/status')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async getWeeklyChallengeStatus(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    const challenge = await this.weeklyChallengesService.findOne(
      req.user.id,
      id,
    );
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
        self: '/v1/weekly-challenges/' + challenge.id + '/status',
        weeklyChallenge: '/v1/weekly-challenges/' + challenge.id,
        current: '/v1/weekly-challenges',
        finish: canFinish
          ? {
              href: '/v1/weekly-challenges/' + challenge.id + '/finish',
              method: 'POST',
            }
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
  ): Promise<WeeklyChallengeResource> {
    const challenge = await this.weeklyChallengesService.finish(
      req.user.id,
      id,
    );

    return this.toWeeklyChallengeResource(challenge);
  }

  private toWeeklyChallengeResource(
    challenge: WeeklyChallenge,
  ): WeeklyChallengeResource {
    const isCompleted = challenge.finished || challenge.progression >= 1;
    const status: 'active' | 'finished' = isCompleted ? 'finished' : 'active';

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
      created_at: challenge.created_at,
      updated_at: challenge.updated_at,
      isCompleted,
      status,
    };

    return toResource(resource, {
      self: '/v1/weekly-challenges/' + challenge.id,
      current: '/v1/weekly-challenges',
      create: { href: '/v1/weekly-challenges', method: 'POST' },
      status: '/v1/weekly-challenges/' + challenge.id + '/status',
      finish: this.canFinish(challenge)
        ? {
            href: '/v1/weekly-challenges/' + challenge.id + '/finish',
            method: 'POST',
          }
        : undefined,
    }) as WeeklyChallengeResource;
  }

  private canFinish(challenge: WeeklyChallenge): boolean {
    return (
      !challenge.finished &&
      challenge.completed_battles >= challenge.target_battles
    );
  }
}
