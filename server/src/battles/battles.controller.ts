import { Controller, Get, Post, Body, Patch, Param, UseGuards, Req, ConflictException } from '@nestjs/common';
import { BattlesService } from './battles.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth-guard';
import { RoadmapService } from 'src/roadmap/roadmap.service';

@Controller('battles')
export class BattlesController {
    constructor(
        private readonly battlesService: BattlesService,
        private readonly roadmapService: RoadmapService,
    ) { }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    async findOne(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        return this.battlesService.findOne(userId, +id);
    }

    @Post('starter/:roadmapId')
    @UseGuards(JwtAuthGuard)
    async createStarterBattles(@Param('roadmapId') roadmapId: string, @Req() req) {
        const userId = req.user.id;

        const roadmap = await this.roadmapService.findOne(userId, +roadmapId);

        const battles = await this.battlesService.createStarterBattles(roadmap);

        return {
            success: true,
            message: 'starter battles created successfully',
            battles: battles
        };
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async create(
        @Body('roadmapId') roadmapId: number,
        @Body('level') level: number,
        @Body('total_distance') total_distance: number,
        @Req() req
    ) {
        const userId = req.user.id;

        const roadmap = await this.roadmapService.findOne(userId, roadmapId);

        const battle = await this.battlesService.create(roadmap, level, total_distance);

        return {
            success: true,
            message: 'Battle erfolgreich erstellt',
            battle: battle
        };
    }

    @Patch(':id/finish')
    @UseGuards(JwtAuthGuard)
    async finishBattle(@Param('id') id: string, @Req() req) {
        const userId = req.user.id;
        const result = await this.battlesService.finishBattle(userId, +id);

        return result;
    }
}