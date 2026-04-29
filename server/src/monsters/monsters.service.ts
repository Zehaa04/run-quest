import { Injectable } from '@nestjs/common';
import { DndService } from '../integrations/dnd/dnd.service';

@Injectable()
export class MonstersService {constructor(private readonly dndApi: DndService) {}

  async getAllMonsters() {
    const data = await this.dndApi.fetchMonsters(); 
    return data; 
  }
}
