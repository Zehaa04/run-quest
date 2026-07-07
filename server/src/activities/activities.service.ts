import {ForbiddenException, Injectable, NotFoundException, PreconditionFailedException, UnauthorizedException} from '@nestjs/common';
import { Activity } from "./entity/activity.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../auth/entities/user.entity";
import { Character } from "../characters/entities/character.entity";
import { Battle } from '../battles/entities/battle.entity';
import { computeEntityEtag } from '../common/etag';

type ActivityResponse = Omit<Activity, 'distance'> & {
  distance: number;
};

@Injectable()
export class ActivitiesService {
  constructor(
      @InjectRepository(Activity) private activityRepository: Repository<Activity>,
      @InjectRepository(User) private userRepository: Repository<User>,
      @InjectRepository(Character) private characterRepository: Repository<Character>,
      @InjectRepository(Battle) private battleRepository: Repository<Battle>,
  ) { }

  async findAll(userId: number, page = 1, limit = 10): Promise<{ data: ActivityResponse[]; total: number; page: number; limit: number }> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));

    const [data, total] = await this.activityRepository.findAndCount({
      where: { user: { id: userId } },
      order: { start_date_local: 'DESC' },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });

    return {
      data: data,
      total,
      page: safePage,
      limit: safeLimit,
    };
  }

  async findOne(userId: number, id: string): Promise<ActivityResponse> {
    const activity = await this.activityRepository.findOne({
      where: { id },
      relations: ['user']
    });
    if (!activity) {
      throw new NotFoundException(`Activity not found`);
    }
    if (activity.user.id !== userId) {
      throw new ForbiddenException(`Access denied`);
    }
    return activity;
  }

  async updateAthleteLevel(userId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException();
    }

    const runs = await this.activityRepository.find({
      where: { user: { id: userId } }
    });

    if (!runs || runs.length === 0) {
      return { score: 0, label: "Beginner" };
    }

    const sortedRuns = [...runs]
        .sort((a, b) => new Date(b.start_date_local).getTime() - new Date(a.start_date_local).getTime())
        .slice(0, 10);

    let totalScore = 0;

    for (const run of sortedRuns) {
      const paceScore = Math.min(100, (run.average_speed / 5.0) * 100);
      const distScore = Math.min(100, (run.distance / 20000) * 100);
      const runScore = (paceScore + distScore) / 2;
      totalScore += runScore;
    }

    const finalScore = Math.round(totalScore / sortedRuns.length);

    let label = "Beginner";
    if (finalScore > 25) label = "Casual Runner";
    if (finalScore > 50) label = "Advanced";
    if (finalScore > 75) label = "Expert";

    user.athlete_level = finalScore;
    await this.userRepository.save(user);

    return { score: finalScore, label };
  }

  // erstellt fake activities zum einfachen testen der challenges/battles
  async seedActivitiesForCurrentBattle(userId: number): Promise<Activity[]> {
    const character = await this.characterRepository.findOne({
      where: { user: { id: userId }, active: true },
      relations: ['roadmap', 'roadmap.current_battle', 'roadmap.current_battle.challenges'],
    });

    if (!character) {
      throw new NotFoundException('No active character found');
    }

    const battle = character.roadmap?.current_battle;
    if (!battle) {
      throw new NotFoundException('No current battle found');
    }

    const progression = battle.progression || 0;
    const totalDistance = battle.total_distance || 0;
    const remaining = totalDistance - progression;

    const now = Date.now();
    if (remaining > 0) {
      await this.battleRepository.update(battle.id, { progression: totalDistance });
      return [];
    }

    // Mob erreicht -> Challenge-Activities seeden
    const challenges = battle.challenges || [];
    if (challenges.length === 0) {
      throw new NotFoundException('No challenges found for the current battle');
    }

    const seededActivities: Activity[] = [];

    for (const [index, challenge] of challenges.entries()) {
      const base = {
        distance: 5000,
        moving_time: 1800,
        average_speed: 2.78,
        max_speed: 3.5,
        total_elevation_gain: 50,
        average_cadence: 80,
        average_heartrate: 140,
        max_heartrate: 160,
        athlete_count: 1,
      };

      const challengeCreatedAt = challenge.created_at
          ? new Date(challenge.created_at).getTime()
          : now;
      const earliestValidTime = Math.max(challengeCreatedAt, now);
      const startDate = new Date(earliestValidTime);

      // AT_LEAST-Felder: Activity-Wert muss >= Zielwert → 5% Puffer nach oben
      if (challenge.distance != null) base.distance = challenge.distance * 1.05;
      if (challenge.moving_time != null) base.moving_time = Math.ceil(challenge.moving_time * 1.05);
      if (challenge.total_elevation_gain != null) base.total_elevation_gain = challenge.total_elevation_gain * 1.05;
      if (challenge.athlete_count != null) base.athlete_count = challenge.athlete_count;
      if (challenge.average_speed != null) base.average_speed = challenge.average_speed * 1.05;
      if (challenge.max_speed != null) base.max_speed = challenge.max_speed * 1.05;
      if (challenge.average_cadence != null) base.average_cadence = challenge.average_cadence * 1.05;

      // AT_MOST-Felder: Activity-Wert muss <= Zielwert -> 5% Puffer nach unten
      if (challenge.average_heartrate != null) base.average_heartrate = challenge.average_heartrate * 0.95;
      if (challenge.max_heartrate != null) base.max_heartrate = challenge.max_heartrate * 0.95;

      // SPECIAL: start_date_local = "HH:mm" -> Activity muss VOR dieser Uhrzeit starten
      if (challenge.start_date_local != null) {
        const [hours, minutes] = challenge.start_date_local.split(':').map(Number);
        const target = new Date(startDate);
        target.setHours(hours, minutes, 0, 0);

        if (target.getTime() <= startDate.getTime()) {
          target.setHours(hours, minutes, 0, 0);
        }

        startDate.setTime(target.getTime() - 60 * 60 * 1000);
      }

      // Konsistenz: Distanz aus Geschwindigkeit ableiten wenn nur moving_time gesetzt
      if (challenge.moving_time != null && challenge.distance == null) {
        base.distance = Math.round(base.average_speed * base.moving_time * 100) / 100;
      }

      // max_speed muss immer >= average_speed sein
      if (base.max_speed < base.average_speed) base.max_speed = base.average_speed * 1.1;

      // max_heartrate muss immer >= average_heartrate sein
      if (base.max_heartrate < base.average_heartrate) base.max_heartrate = base.average_heartrate * 1.05;

      const activity = this.activityRepository.create({
        id: String(-(now + index)),
        name: `Seeded run for "${challenge.category}" challenge`,
        user: { id: userId },
        distance: Math.round(base.distance * 100) / 100,
        moving_time: Math.round(base.moving_time),
        total_elevation_gain: Math.round(base.total_elevation_gain * 10) / 10,
        athlete_count: Math.ceil(base.athlete_count),
        start_date_local: startDate,
        average_speed: Math.round(base.average_speed * 1000) / 1000,
        max_speed: Math.round(base.max_speed * 1000) / 1000,
        average_cadence: Math.round(base.average_cadence * 10) / 10,
        average_heartrate: Math.round(base.average_heartrate),
        max_heartrate: Math.round(base.max_heartrate),
      });

      seededActivities.push(activity);
    }

    return await this.activityRepository.save(seededActivities);
  }

  async update(id: number | string, userId: number, updateData: any, ifMatch?: string): Promise<Activity> {
    const activity = await this.activityRepository.findOne({
      where: { id: String(id) },
      relations: ['user']
    });
    if (!activity) {
      throw new NotFoundException(`Activity not found`);
    }
    if (activity.user.id !== userId) {
      throw new ForbiddenException(`Access denied`);
    }
    if (ifMatch && ifMatch !== computeEntityEtag(activity)) {
      throw new PreconditionFailedException('Activity was modified by another request, please reload it');
    }
    Object.assign(activity, updateData);
    if (updateData.distance !== undefined || updateData.moving_time !== undefined) {
      const distance = updateData.distance !== undefined ? updateData.distance : activity.distance;
      const movingTime = updateData.moving_time !== undefined ? updateData.moving_time : activity.moving_time;
      activity.average_speed = movingTime > 0 ? distance / movingTime : 0;
    }
    return this.activityRepository.save(activity);
  }
}