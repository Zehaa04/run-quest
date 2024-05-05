import { Controller, Get, Param } from '@nestjs/common';
import { MonstersService } from './monsters.service';

@Controller('monsters')
export class MonstersController {
    constructor(private readonly monstersService: MonstersService) { }

    @Get() // GET /monsters
    async getMonsters() {
        return await this.monstersService.getMonsters();
    }

    @Get(':monsterId') // GET /monsters/:monsterId
    async getMonsterById(@Param('monsterId') monsterId: string) {
        return await this.monstersService.getMonsterById(monsterId);
    }

    @Get() // GET /races
    async getRaces() {
        return await this.monstersService.getRaces();
    }
}