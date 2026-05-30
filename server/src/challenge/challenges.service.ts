import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { Challenge } from './entities/challenge.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Battle } from '../battles/entities/battle.entity';
import { challengeTemplates } from './challenge-templates';
@Injectable()
export class ChallengesService {
  constructor(
    @InjectRepository(Challenge) private challengeRepository: Repository<Challenge>,
    @InjectRepository(Battle)
    private readonly battleRepository: Repository<Battle>,
  ) { }
  async getAthleteLevelByBattleId(battleId: number): Promise<number> {
    const battle = await this.battleRepository.findOne({
      where: { id: battleId },
      relations: [
        'roadmap',
        'roadmap.character',
        'roadmap.character.user',
      ],
    });

    if (!battle) {
      throw new NotFoundException(`Battle with ID ${battleId} not found`);
    }

    if (!battle.roadmap?.character?.user?.athlete_level) {
      throw new NotFoundException(`Athlete level not found for battle ${battleId}`);
    }

    return battle.roadmap.character.user.athlete_level;
  }

  async createChallenge(battleId: number) {
    const battle = await this.battleRepository.findOne({
      where: { id: battleId },
      relations: {
        roadmap: {
          character: {
            user: true,
          },
        },
      },
    });

    if (!battle) {
      throw new NotFoundException(`Battle with ID ${battleId} not found`);
    }


    const athleteLevel = battle.roadmap?.character?.user?.athlete_level;
    if (athleteLevel === undefined) {
      throw new NotFoundException(`Athlete level not found for battle ${battleId}`);
    }


    const randomTemplate = challengeTemplates[Math.floor(Math.random() * challengeTemplates.length)];
    const category = 'Laufen';
    const randomFactor = 0.5 + Math.random() * 1.5;
    const adjustedValue: number = Math.round(randomTemplate.targetValue * athleteLevel * randomFactor);
    console.log("target value", randomTemplate.targetValue)
    console.log("adjusted Value", adjustedValue)
    const description = randomTemplate.description.replace(
      'x',
      adjustedValue.toString()
    );
    const challenge = this.challengeRepository.create({
      battle: battle,
      description: description,
      category: category,
      [randomTemplate.targetField]: adjustedValue,
      progression: 0,
      finished: false,
    });

    const savedChallenge = await this.challengeRepository.save(challenge);

    return {
      ...savedChallenge,
      athlete_level: athleteLevel,
    };
  }

  findAll() {
    return `This action returns all characters`;
  }

  findOne(id: number) {
    return `This action returns a #${id} character`;
  }

  update(id: number, dto: UpdateChallengeDto) {
    return `This action updates a #${id} character`;
  }

  remove(id: number) {
    return `This action removes a #${id} character`;
  }

}
