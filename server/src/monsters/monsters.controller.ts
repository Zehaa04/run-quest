import { Controller, Get, Param, Header, UseInterceptors, Query } from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { toResource } from 'src/common/hypermedia';
import { MonstersService } from './monsters.service';
import { GetMonstersQueryDto } from './dto/get-monsters-query.dto';

@Controller('monsters')
@UseInterceptors(CacheInterceptor)
export class MonstersController {
    constructor(private readonly monstersService: MonstersService) { }

    @Get() // GET /monsters?page=1&limit=20
    @CacheTTL(86400 * 1000)
    @Header('Cache-Control', 'public, max-age=86400')
    async getMonsters(@Query() query: GetMonstersQueryDto) {
        const { page = 1, limit = 20 } = query;
        const pagedData = await this.monstersService.getMonsters(page, limit);

        const totalPages = Math.max(1, Math.ceil(pagedData.total / pagedData.limit));

        return toResource(
            {
                total: pagedData.total,
                page: pagedData.page,
                limit: pagedData.limit,
                _embedded: {
                    monsters: pagedData.results.map((monster: any) => this.toMonsterListItem(monster)),
                },
            },
            {
                self: `/monsters?page=${pagedData.page}&limit=${pagedData.limit}`,
                next: pagedData.page < totalPages ? `/monsters?page=${pagedData.page + 1}&limit=${pagedData.limit}` : undefined,
                prev: pagedData.page > 1 ? `/monsters?page=${pagedData.page - 1}&limit=${pagedData.limit}` : undefined,
            },
        );
    }

    @Get(':monsterId') // GET /monsters/:monsterId
    @CacheTTL(86400 * 1000)
    @Header('Cache-Control', 'public, max-age=86400')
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