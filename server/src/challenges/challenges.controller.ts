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
                    self: `/activities/${activity.id}`,
                    collection: '/activities',
                }) : null,
            },
            {
                self: `/challenges/${id}/status`,
                challenge: `/challenges/${id}`,
                finish: activity ? { href: `/challenges/${id}/finish`, method: 'POST' } : undefined,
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
            self: '/challenges/' + challenge.id,
            status: '/challenges/' + challenge.id + '/status',
            finish: !challenge.finished ? { href: '/challenges/' + challenge.id + '/finish', method: 'POST' } : undefined,
            battle: challenge.battle?.id ? '/battles/' + challenge.battle.id : undefined,
            nextChallenge: nextChallenge ? '/challenges/' + nextChallenge.id : undefined,
            activity: challenge.used_activity_id ? '/activities/' + challenge.used_activity_id : undefined,
        });
    }
}