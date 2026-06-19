import { Controller, Get } from '@nestjs/common';
import { toResource } from 'src/common/hypermedia';
import { RacesService } from './races.service';

@Controller('races')
export class RacesController {
    constructor(private readonly racesService: RacesService) {}

    @Get() // GET /races
    async getRaces() {
        const races = await this.racesService.getRaces();

        return toResource(
            {
                ...races,
                results: (races.results || []).map((item: any) => toResource(item, {
                    collection: '/races',
                    dndApi: item.url,
                })),
            },
            {
                self: '/races',
            },
        );
    }
}
