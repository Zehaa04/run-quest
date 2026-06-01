import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { Challenge } from './entities/challenge.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Battle } from '../battles/entities/battle.entity';
import { challengeTemplates } from './challenge-templates';
import { User } from 'src/auth/user.entity';

@Injectable()
export class ChallengesService {
  constructor(
    @InjectRepository(Challenge) private challengeRepository: Repository<Challenge>,
    @InjectRepository(Battle) private readonly battleRepository: Repository<Battle>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) { }

  async createBattleChallenges(battleId: number) {
    const battle = await this.battleRepository.findOne({
      where: { id: battleId },
      relations: { roadmap: { character: { user: true } } }
    });

    if (!battle) {
      throw new NotFoundException(`Battle with ID ${battleId} not found`);
    }

    const athleteLevel = battle.roadmap.character.user.athlete_level;

    const challenges: any[] = [];
    const categories = new Set();

    while (challenges.length < 3) {
      const challenge = await this.getRandomChallenge(athleteLevel);
      if (!categories.has(challenge.category)) {
        categories.add(challenge.category);
        challenges.push(this.challengeRepository.create({
          battle,
          description: challenge.description,
          category: challenge.category,
          [challenge.targetField]: challenge.target_value,
        }));
      }
    }

    await this.challengeRepository.save(challenges);
    return challenges;
  }

  async getRandomChallenge(athleteLevel: number) {
    const template = challengeTemplates[Math.floor(Math.random() * challengeTemplates.length)];

    // prüfe ob template min/max hat
    const hasMinMax = (t: any): t is typeof template & { minValue: number; maxValue: number } => {
      return t.minValue !== undefined && t.maxValue !== undefined;
    };

    let targetValue: any;

    if (hasMinMax(template)) {
      const t = athleteLevel / 100;
      const base = Math.round((template.minValue + (template.maxValue - template.minValue) * t) * 10) / 10;
      targetValue = Math.round((base + base * (Math.random() * 0.3 - 0.1)) * 10) / 10;
    } else if (template.category === 'social') {
      targetValue = Math.random() < 0.75 ? 2 : 3;
    } else if (template.category === 'discipline') {
      const times = ["05:00", "06:00", "07:00", "08:00", "09:00", "10:00"];
      targetValue = times[Math.floor(Math.random() * times.length)];
    }

    if (template.targetField == 'moving_time') {
      targetValue = Math.floor(targetValue);
    }

    // Format Map
    const formatMap: Record<string, (v: any) => string> = {
      distance: (v) => `${Math.round(v / 1000 * 10) / 10} km`,
      moving_time: (v) => `${Math.ceil(v / 60)} min`,
      average_speed: (v) => `${Math.round(v * 3.6 * 10) / 10} km/h`,
      max_speed: (v) => `${Math.round(v * 3.6 * 10) / 10} km/h`,
      average_cadence: (v) => `${Math.ceil(v * 2)} spm`,
      total_elevation_gain: (v) => `${Math.ceil(v)} m`,
      max_heartrate: (v) => `${Math.ceil(v)} bpm`,
      average_heartrate: (v) => `${Math.floor(v)} bpm`,
      athlete_count: (v) => `${v}`,
      start_date_local: (v) => v,
    };

    const formatter = formatMap[template.targetField];
    const readableValue = formatter ? formatter(targetValue) : String(targetValue);

    return {
      description: template.description.replace('xxx', readableValue),
      category: template.category,
      targetField: template.targetField,
      target_value: targetValue,
      readable_value: readableValue,
    };
  }

  findAll() {
    return `This action returns all challenges`;
  }

  async findOne(challengeId: number) {
    const challenge = await this.challengeRepository.findOne({
      where: { id: challengeId },
      relations: {
        battle: {
          roadmap: {
            character: {
              user: true,
            },
          },
        }
      },
    });

    if (!challenge) {
      throw new NotFoundException(`Challenge with ID ${challengeId} not found or not associated to the requesting user`);
    }
    return challenge;
  }

  update(id: number, dto: UpdateChallengeDto) {
    return `This action updates a #${id} challenge`;
  }

  remove(id: number) {
    return `This action removes a #${id} challenge`;
  }
}
