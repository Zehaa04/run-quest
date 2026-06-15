import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { Challenge } from './entities/challenge.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Battle } from '../battles/entities/battle.entity';
import { challengeTemplates } from './challenge-templates';
import { User } from 'src/auth/entities/user.entity';
import { Activity } from 'src/activities/entity/activity.entity';

@Injectable()
export class ChallengesService {
  constructor(
      @InjectRepository(Challenge) private challengeRepository: Repository<Challenge>,
      @InjectRepository(Battle) private readonly battleRepository: Repository<Battle>,
      @InjectRepository(Activity) private readonly activityRepository: Repository<Activity>,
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
      distance: (v) => `${Math.round(v / 1000 * 10) / 10}`,
      moving_time: (v) => `${Math.ceil(v / 60)}`,
      average_speed: (v) => `${Math.round(v * 3.6 * 10) / 10}`,
      max_speed: (v) => `${Math.round(v * 3.6 * 10) / 10}`,
      average_cadence: (v) => `${Math.ceil(v * 2)}`,
      total_elevation_gain: (v) => `${Math.ceil(v)}`,
      max_heartrate: (v) => `${Math.ceil(v)}`,
      average_heartrate: (v) => `${Math.floor(v)}`,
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

  async checkChallenge(userId: number, challengeId: number): Promise<Activity | null> {
    const challenge = await this.challengeRepository.findOne({
      where: {
        id: challengeId,
        finished: false,
        battle: { roadmap: { character: { user: { id: userId } } } },
      },
      relations: ['battle', 'battle.roadmap', 'battle.roadmap.character', 'battle.roadmap.character.user'],
    });

    if (!challenge) return null;

    const battle = challenge.battle;

    // Mob muss erreicht sein
    if ((battle.progression ?? 0) < (battle.total_distance ?? 0)) return null;

    const activities = await this.activityRepository
        .createQueryBuilder('activity')
        .where('activity.user_id = :userId', { userId })
        .andWhere(
            "activity.start_date_local > ((:createdAt)::timestamptz AT TIME ZONE 'Europe/Berlin')",
            { createdAt: challenge.created_at }
        )
        .orderBy('activity.start_date_local', 'ASC')
        .getMany();

    return activities.find((a) => this.satisfiesChallenge(a, challenge)) ?? null;
  }

  async completeChallenge(userId: number, challengeId: number): Promise<Challenge> {
    const challenge = await this.challengeRepository.findOne({
      where: {
        id: challengeId,
        finished: false,
        battle: { roadmap: { character: { user: { id: userId } } } },
      },
      relations: ['battle', 'battle.roadmap', 'battle.roadmap.character', 'battle.roadmap.character.user'],
    });

    if (!challenge) {
      throw new NotFoundException(`Challenge ${challengeId} not found or already finished`);
    }

    // Prüfe ob Mob erreicht ist
    const battle = challenge.battle;
    const progression = battle.progression || 0;
    const totalDistance = battle.total_distance || 0;
    if (progression < totalDistance) {
      throw new ConflictException('Mob not reached yet. Complete the travel challenge first.');
    }

    const match = await this.checkChallenge(userId, challengeId);

    if (!match) {
      throw new NotFoundException('No eligible activity found for this challenge');
    }

    await this.challengeRepository.update(challengeId, {
      finished: true,
      used_activity_id: match.id,
      used_activity_name: match.name ?? null,
      used_activity_date: match.start_date_local,
      used_activity_value: this.getUsedValue(match, challenge),
    });

    const updated = await this.challengeRepository.findOne({ where: { id: challengeId } });
    if (!updated) throw new NotFoundException(`Challenge ${challengeId} not found`);
    return updated;
  }

  private satisfiesChallenge(activity: Activity, challenge: Challenge): boolean {
    // AT_LEAST-Felder
    if (challenge.distance != null && Number(activity.distance) < challenge.distance) return false;
    if (challenge.moving_time != null && activity.moving_time < challenge.moving_time) return false;
    if (challenge.total_elevation_gain != null && activity.total_elevation_gain < challenge.total_elevation_gain) return false;
    if (challenge.athlete_count != null && activity.athlete_count < challenge.athlete_count) return false;
    if (challenge.average_speed != null && activity.average_speed < challenge.average_speed) return false;
    if (challenge.max_speed != null && activity.max_speed < challenge.max_speed) return false;
    if (challenge.average_cadence != null) {
      if (activity.average_cadence == null || activity.average_cadence < challenge.average_cadence) return false;
    }

    // AT_MOST-Felder
    if (challenge.average_heartrate != null) {
      if (activity.average_heartrate == null || activity.average_heartrate > challenge.average_heartrate) return false;
    }
    if (challenge.max_heartrate != null) {
      if (activity.max_heartrate == null || activity.max_heartrate > challenge.max_heartrate) return false;
    }

    // SPECIAL: activity.start_date_local muss VOR challenge.start_date_local (HH:mm) liegen
    if (challenge.start_date_local != null) {
      const [h, m] = challenge.start_date_local.split(':').map(Number);
      const d = new Date(activity.start_date_local);
      const activityMinutes = d.getHours() * 60 + d.getMinutes();
      const targetMinutes = h * 60 + m;
      if (activityMinutes >= targetMinutes) return false;
    }

    return true;
  }

  private getUsedValue(activity: Activity, challenge: Challenge): number | null {
    if (challenge.distance != null) return Number(activity.distance);
    if (challenge.moving_time != null) return activity.moving_time;
    if (challenge.total_elevation_gain != null) return activity.total_elevation_gain;
    if (challenge.athlete_count != null) return activity.athlete_count;
    if (challenge.average_speed != null) return activity.average_speed;
    if (challenge.max_speed != null) return activity.max_speed;
    if (challenge.average_cadence != null) return activity.average_cadence;
    if (challenge.average_heartrate != null) return activity.average_heartrate;
    if (challenge.max_heartrate != null) return activity.max_heartrate;
    return null;
  }
}