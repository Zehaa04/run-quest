import { Controller, Get } from '@nestjs/common';
import { RacesService } from './races.service';

@Controller('races')
export class RacesController {
    constructor(private readonly racesService: RacesService) {}

    @Get() // GET /races
    async getRaces() {
        return await this.racesService.getRaces();
    }
}
