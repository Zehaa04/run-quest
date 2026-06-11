import { Injectable } from '@nestjs/common';
import { DndService } from '../integrations/dnd/dnd.service';

@Injectable()
export class RacesService {
    constructor(private readonly dndApi: DndService) { }

    async getRaces() {
        const data = await this.dndApi.fetchRaces();
        return data;
    }
}
