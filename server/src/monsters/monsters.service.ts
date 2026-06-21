import { Injectable } from '@nestjs/common';
import { DndService } from '../integrations/dnd/dnd.service';

@Injectable()
export class MonstersService {
  constructor(private readonly dndApi: DndService) { }

  async getMonsters(page: number, limit: number) {
    const data = await this.dndApi.fetchMonsters();

    const allMonsters = data.results || [];
    const total = allMonsters.length;

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedResults = allMonsters.slice(startIndex, endIndex);

    return {
      total,
      page,
      limit,
      results: paginatedResults,
    };
  }

  async getMonsterById(monsterId: string) {
    return this.dndApi.fetchMonsterById(monsterId);
  }

  async getRandomMonster() {
    const monsters = await this.dndApi.fetchMonsters();
    const randomMonsterindex = Math.floor(Math.random() * monsters['count']);
    return monsters['results'][randomMonsterindex];
  }
}