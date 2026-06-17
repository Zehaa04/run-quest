import {Controller, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards} from '@nestjs/common';
import {BattlesService} from './battles.service';
import {JwtAuthGuard} from 'src/auth/guards/jwt-auth-guard';

@Controller('battles')
export class BattlesController {
    constructor(
        private readonly battlesService: BattlesService,
    ) { }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    async findOne(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        return this.battlesService.findOne(userId, +id);
    }

    @Get(':id/challenges')
    @UseGuards(JwtAuthGuard)
    async findChallenges(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const battle = await this.battlesService.findOne(userId, +id);
        return battle.challenges;
    }

    @Post(':id/finish')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async finishBattle(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        return await this.battlesService.finishBattle(userId, +id);
    }
}