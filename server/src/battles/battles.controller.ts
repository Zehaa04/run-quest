import { Controller, Get, HttpCode, Param, Post, Req, UseGuards, Header } from '@nestjs/common';
import { BattlesService } from './battles.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';

@Controller('battles')
export class BattlesController {
    constructor(
        private readonly battlesService: BattlesService,
    ) { }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @Header('Cache-Control', 'no-store')
    async findOne(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const battle = await this.battlesService.findOne(userId, +id);

        return this.addBattleLinks(battle);
    }

    @Get(':id/challenges')
    @UseGuards(JwtAuthGuard)
    @Header('Cache-Control', 'no-store')
    async findChallenges(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const battle = await this.battlesService.findOne(userId, +id);
        const challenges = battle.challenges || [];
        const linkedChallenges = challenges.map((challenge: any) => this.addChallengeLinks(challenge));

        return toResource(
            {
                total: challenges.length,
                _embedded: {
                    challenges: linkedChallenges,
                },
            },
            {
                self: `/battles/${battle.id}/challenges`,
                battle: `/battles/${battle.id}`,
            },
        );
    }

    @Post(':id/finish')
    @UseGuards(JwtAuthGuard)
    @HttpCode(200)
    async finishBattle(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const result = await this.battlesService.finishBattle(userId, +id);

        const finishedBattle = result.battle
            ? this.addBattleLinks(result.battle)
            : undefined;
        const nextBattle = result.nextBattle
            ? this.addBattleLinks(result.nextBattle)
            : undefined;

        const response = {
            ...result,
            battle: finishedBattle,
            nextBattle: nextBattle,
        };

        return toResource(response, {
            self: { href: `/battles/${id}/finish`, method: 'POST' },
            battle: `/battles/${id}`,
            roadmap: result.battle?.roadmap?.id
                ? `/roadmaps/${result.battle.roadmap.id}`
                : undefined,
        });
    }

    private addBattleLinks(battle: any) {
        const completedChallenges = (battle.challenges || []).filter((challenge: any) => challenge.finished).length;
        const canFinish = !battle.finished
            && completedChallenges >= 2
            && (battle.progression ?? 0) >= (battle.total_distance ?? 0);

        return toResource(battle, {
            self: '/battles/' + battle.id,
            challenges: '/battles/' + battle.id + '/challenges',
            finish: canFinish ? { href: '/battles/' + battle.id + '/finish', method: 'POST' } : undefined,
            roadmap: battle.roadmap?.id ? '/roadmaps/' + battle.roadmap.id : undefined,
            monster: battle.monster_id ? '/monsters/' + battle.monster_id : undefined,
        });
    }

    private addChallengeLinks(challenge: any) {
        return toResource(challenge, {
            self: `/challenges/${challenge.id}`,
            status: `/challenges/${challenge.id}/status`,
        });
    }
}