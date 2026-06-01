import { Controller, Get, Post, Body, Patch, Param, UseGuards, Req, ConflictException } from '@nestjs/common';
import { BattlesService } from './battles.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth-guard';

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

    @Patch(':id/finish')
    @UseGuards(JwtAuthGuard)
    async finishBattle(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const result = await this.battlesService.finishBattle(userId, +id);

        return result;
    }
}