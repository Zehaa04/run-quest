import { Controller, Get, Header, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { WeeklyChallenge } from './entities/weekly-challenge.entity';
import { WeeklyChallengesService } from './weekly-challenges.service';

@Controller('weekly_challenges')
export class WeeklyChallengesController {
  constructor(
    private readonly weeklyChallengesService: WeeklyChallengesService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findCurrent(@Req() req) {
    const challenge = await this.weeklyChallengesService.findCurrent(req.user.id);

    return this.toWeeklyChallengeResource(challenge);
  }

  @Post(':id/finish')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async finish(@Param('id') id: string, @Req() req) {
    const challenge = await this.weeklyChallengesService.finish(req.user.id, +id);

    return this.toWeeklyChallengeResource(challenge);
  }

  private toWeeklyChallengeResource(challenge: WeeklyChallenge) {
    const resource = { ...challenge } as Partial<WeeklyChallenge>;
    delete resource.user;

    const canFinish = !challenge.finished && challenge.completed_battles >= challenge.target_battles;

    return {
      ...resource,
      _links: {
        self: { href: '/weekly_challenges' },
        finish: canFinish
          ? { href: `/weekly_challenges/${challenge.id}/finish`, method: 'POST' }
          : undefined,
      },
    };
  }
}
