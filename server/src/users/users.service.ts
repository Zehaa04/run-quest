import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/auth/entities/user.entity';
import { Character } from 'src/characters/entities/character.entity';
import { Battle } from 'src/battles/entities/battle.entity';
import { Challenge } from 'src/challenges/entities/challenge.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Character) private readonly characterRepository: Repository<Character>,
    @InjectRepository(Battle) private readonly battleRepository: Repository<Battle>,
    @InjectRepository(Challenge) private readonly challengeRepository: Repository<Challenge>,
  ) {}

  async findProfile(userId: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async remove(userId: number): Promise<void> {
    const result = await this.userRepository.delete(userId);

    if (result.affected === 0) {
      throw new NotFoundException('User not found');
    }
  }

  async getGameProgress(userId: number): Promise<{
    charactersCount: number;
    finishedChallengesCount: number;
    finishedBattlesCount: number;
  }> {
    const charactersCount = await this.characterRepository.count({
      where: {
        user: { id: userId },
      },
    });

    const finishedBattlesCount = await this.battleRepository
      .createQueryBuilder('battle')
      .innerJoin('battle.roadmap', 'roadmap')
      .innerJoin('roadmap.character', 'character')
      .innerJoin('character.user', 'user')
      .where('user.id = :userId', { userId })
      .andWhere('battle.finished = true')
      .getCount();

    const finishedChallengesCount = await this.challengeRepository
      .createQueryBuilder('challenge')
      .innerJoin('challenge.battle', 'battle')
      .innerJoin('battle.roadmap', 'roadmap')
      .innerJoin('roadmap.character', 'character')
      .innerJoin('character.user', 'user')
      .where('user.id = :userId', { userId })
      .andWhere('challenge.finished = true')
      .getCount();

    return {
      charactersCount,
      finishedChallengesCount,
      finishedBattlesCount,
    };
  }
}
