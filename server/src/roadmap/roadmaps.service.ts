import {ForbiddenException, Injectable, NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Roadmap } from './entities/roadmap.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RoadmapsService {
  constructor(
    @InjectRepository(Roadmap) private roadmapRepository: Repository<Roadmap>,
  ) { }

  async findOne(userId: number, id: number) {
    const roadmap = await this.roadmapRepository.findOne({
      where: { id },
      relations: ['character', 'character.user', 'current_battle', 'current_battle.challenges', 'battles', 'battles.challenges']
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap not found`);
    }

    if (!roadmap.character) {
      throw new NotFoundException(`Character not found`);
    }

    if (roadmap.character.user.id !== userId) {
      throw new ForbiddenException(`Access denied`);
    }

    return roadmap;
  }
}
