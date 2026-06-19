import { Controller, Get, Param } from '@nestjs/common';
import { toResource } from 'src/common/hypermedia';
import { MonstersService } from './monsters.service';

@Controller('monsters')
export class MonstersController {
    constructor(private readonly monstersService: MonstersService) { }

    @Get() // GET /monsters
    async getMonsters() {
        const monsters = await this.monstersService.getMonsters();

        return toResource(
            {
                ...monsters,
                results: (monsters.results || []).map((monster: any) => this.toMonsterListItem(monster)),
            },
            {
                self: '/monsters',
            },
        );
    }

    @Get(':monsterId') // GET /monsters/:monsterId
    async getMonsterById(@Param('monsterId') monsterId: string) {
        const monster = await this.monstersService.getMonsterById(monsterId);

        return toResource(monster, {
            self: `/monsters/${monsterId}`,
            collection: '/monsters',
            dndApi: monster.url,
        });
    }

    private toMonsterListItem(monster: any) {
        return toResource(monster, {
            self: `/monsters/${monster.index}`,
            collection: '/monsters',
            dndApi: monster.url,
        });
    }
}
