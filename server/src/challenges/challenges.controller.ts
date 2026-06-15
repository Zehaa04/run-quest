import { Controller, Get, Post, Param, UseGuards, Req } from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';

@Controller('challenges')
export class ChallengesController {
    constructor(private readonly challengeService: ChallengesService) {}

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    findOne(@Param('id') id: string) {
        return this.challengeService.findOne(+id);
    }

    @Get(':id/check')
    @UseGuards(JwtAuthGuard)
    async check(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const activity = await this.challengeService.checkChallenge(userId, +id);
        return { canComplete: activity !== null, activity: activity ?? null };
    }

    @Post(':id/complete')
    @UseGuards(JwtAuthGuard)
    async complete(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        return this.challengeService.completeChallenge(userId, +id);
    }
}