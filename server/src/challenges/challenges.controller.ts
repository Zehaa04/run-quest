import { Controller, Get, Param, UseGuards } from '@nestjs/common';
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
}
