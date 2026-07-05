import {Controller, Get, Post, Param, UseGuards, Req, ParseIntPipe, Header, HttpCode} from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';

@Controller('challenges')
export class ChallengesController {
    constructor(private readonly challengeService: ChallengesService) {}

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @Header('Cache-Control', 'no-store')
    async findOne(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const challenge = await this.challengeService.findOne(userId, +id);
        return this.toChallengeResource(challenge);
    }

    @Get(':id/status')
    @UseGuards(JwtAuthGuard)
    @Header('Cache-Control', 'no-store')
    async getChallengeStatus(
        @Param('id', ParseIntPipe) id: number,
        @Req() req
    ) {
        const userId = req.user.id;
        const activity = await this.challengeService.challengeStatus(userId, id);

        return toResource(
            {
                canFinish: activity !== null,
                activity: activity ? toResource(activity, {
                    self: `/v1/activities/${activity.id}`,
                    collection: '/v1/activities',
                }) : null,
            },
            {
                self: `/v1/challenges/${id}/status`,
                challenge: `/v1/challenges/${id}`,
                finish: activity ? { href: `/v1/challenges/${id}/finish`, method: 'POST' } : undefined,
            },
        );
    }

    @Post(':id/finish')
    @UseGuards(JwtAuthGuard)
    @HttpCode(200)
    async finish(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const challenge = await this.challengeService.finishChallenge(userId, +id);

        return this.toChallengeResource(challenge);
    }

    private toChallengeResource(challenge: any) {
        const nextChallenge = (challenge.battle?.challenges || [])
            .filter((candidate: any) => candidate.id !== challenge.id)
            .find((candidate: any) => !candidate.finished);

        return toResource(challenge, {
            self: '/v1/challenges/' + challenge.id,
            status: '/v1/challenges/' + challenge.id + '/status',
            finish: !challenge.finished ? { href: '/v1/challenges/' + challenge.id + '/finish', method: 'POST' } : undefined,
            battle: challenge.battle?.id ? '/v1/battles/' + challenge.battle.id : undefined,
            nextChallenge: nextChallenge ? '/v1/challenges/' + nextChallenge.id : undefined,
            activity: challenge.used_activity_id ? '/v1/activities/' + challenge.used_activity_id : undefined,
        });
    }
}