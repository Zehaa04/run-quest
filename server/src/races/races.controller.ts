import { Controller, Get, Header, UseInterceptors } from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { toResource } from 'src/common/hypermedia';
import { RacesService } from './races.service';

@Controller('races')
@UseInterceptors(CacheInterceptor)
export class RacesController {
    constructor(private readonly racesService: RacesService) {}

    @Get() // GET /races
    @CacheTTL(86400 * 1000)
    @Header('Cache-Control', 'public, max-age=86400, must-revalidate')
    async getRaces() {
        const races = await this.racesService.getRaces();

        return toResource(
            {
                total: races.count,
                _embedded: {
                    races: (races.results || []).map((item: any) => toResource(item, {
                        self: `/races/${item.index}`,
                        collection: '/races',
                        dndApi: item.url,
                    })),
                },
            },
            {
                self: '/races',
            },
        );
    }
}