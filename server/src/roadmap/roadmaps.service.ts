import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Roadmap } from './entities/roadmap.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RoadmapsService {
  constructor(
    @InjectRepository(Roadmap) private roadmapRepository: Repository<Roadmap>,
  ) { }

  async findOne(userId: number, id: number) {
    if (!userId) {
      throw new Error('No user ID provided');
    }

    const roadmapEntry = await this.roadmapRepository.findOne({
      where: {
        id: id,
        character: {
          user: { id: userId }
        }
      },
      relations: ['character', 'current_battle', 'current_battle.challenges', 'battles', 'battles.challenges']
    });

    if (!roadmapEntry) {
      throw new NotFoundException(`Roadmap with ID ${id} not found.`);
    }

    return roadmapEntry;
  }
}
