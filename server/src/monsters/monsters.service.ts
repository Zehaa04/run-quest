import { Injectable } from '@nestjs/common';
import { DndService } from '../integrations/dnd/dnd.service';

@Injectable()
export class MonstersService {
  constructor(private readonly dndApi: DndService) { }

  async getMonsters() {
    const data = await this.dndApi.fetchMonsters();
    return data;
  }

  async getMonsterById(monsterId: string) {
    const data = await this.dndApi.fetchMonsterById(monsterId);
    return data;
  }

  async getRandomMonster() {
    const monsters = await this.dndApi.fetchMonsters();
    const randomMonsterindex = Math.floor(Math.random() * monsters['count']);
    
    return monsters['results'][randomMonsterindex];
  }
}
