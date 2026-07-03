import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/auth/entities/user.entity';
import { Battle } from 'src/battles/entities/battle.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { WeeklyChallenge } from './entities/weekly-challenge.entity';

@Injectable()
export class WeeklyChallengesService {
  constructor(
    @InjectRepository(WeeklyChallenge)
    private readonly weeklyChallengeRepository: Repository<WeeklyChallenge>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Battle)
    private readonly battleRepository: Repository<Battle>,
  ) {}

  async findCurrent(userId: number): Promise<WeeklyChallenge> {
    const { weekStart, weekEnd } = this.getCurrentWeekWindow();
    const weeklyChallenge = await this.findCurrentWeekChallenge(
      userId,
      weekStart,
      false,
    );

    if (!weeklyChallenge) {
      throw new NotFoundException('No weekly challenge for current week');
    }

    return this.calculateProgress(userId, weeklyChallenge, weekStart, weekEnd);
  }

  async createCurrent(userId: number): Promise<WeeklyChallenge> {
    const user = await this.findUser(userId);
    const { weekStart, weekEnd } = this.getCurrentWeekWindow();
    let weeklyChallenge = await this.findCurrentWeekChallenge(
      userId,
      weekStart,
      true,
    );

    if (!weeklyChallenge) {
      weeklyChallenge = await this.createCurrentWeekChallenge(
        user,
        weekStart,
        weekEnd,
      );
      await this.deleteDuplicateCurrentWeekChallenges(
        userId,
        weekStart,
        weeklyChallenge.id,
      );
    }

    if (!weeklyChallenge) {
      throw new NotFoundException('Weekly challenge could not be created');
    }

    if (weeklyChallenge.category !== 'battle') {
      await this.convertToBattleChallenge(weeklyChallenge, userId, weekStart);
    }

    return this.refreshProgress(userId, weeklyChallenge, weekStart, weekEnd);
  }

  async countFinishedWeeklyChallenges(userId: number): Promise<number> {
    return this.weeklyChallengeRepository.count({
      where: {
        user: { id: userId },
        finished: true,
      },
    });
  }

  async findRecent(
    userId: number,
    page = 1,
    limit = 5,
  ): Promise<{
    items: WeeklyChallenge[];
    total: number;
    page: number;
    limit: number;
  }> {
    const safePage = Number.isFinite(page) ? Math.max(1, page) : 1;
    const safeLimit = Number.isFinite(limit)
      ? Math.min(Math.max(1, limit), 20)
      : 5;
    const [items, total] = await this.weeklyChallengeRepository.findAndCount({
      where: {
        user: { id: userId },
      },
      relations: ['user'],
      order: {
        week_start: 'DESC',
        id: 'DESC',
      },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });

    const { weekStart, weekEnd } = this.getCurrentWeekWindow();
    const currentWeek = this.toDateString(weekStart);
    const itemsWithProgress = await Promise.all(
      items.map(async (challenge) => {
        if (challenge.week_start !== currentWeek) {
          return challenge;
        }

        return this.calculateProgress(userId, challenge, weekStart, weekEnd);
      }),
    );

    return {
      items: itemsWithProgress,
      total,
      page: safePage,
      limit: safeLimit,
    };
  }

  async findOne(
    userId: number,
    weeklyChallengeId: number,
  ): Promise<WeeklyChallenge> {
    const weeklyChallenge = await this.weeklyChallengeRepository.findOne({
      where: { id: weeklyChallengeId },
      relations: ['user'],
    });

    if (!weeklyChallenge) {
      throw new NotFoundException(
        'Weekly challenge ' + weeklyChallengeId + ' not found',
      );
    }

    if (weeklyChallenge.user.id !== userId) {
      throw new ForbiddenException(
        'No access to weekly challenge ' + weeklyChallengeId,
      );
    }

    const { weekStart, weekEnd } = this.getCurrentWeekWindow();

    if (weeklyChallenge.week_start !== this.toDateString(weekStart)) {
      return weeklyChallenge;
    }

    return this.calculateProgress(userId, weeklyChallenge, weekStart, weekEnd);
  }

  async finish(
    userId: number,
    weeklyChallengeId: number,
  ): Promise<WeeklyChallenge> {
    const { weekStart, weekEnd } = this.getCurrentWeekWindow();
    const weeklyChallenge = await this.weeklyChallengeRepository.findOne({
      where: {
        id: weeklyChallengeId,
        week_start: this.toDateString(weekStart),
      },
      relations: ['user'],
    });

    if (!weeklyChallenge) {
      throw new NotFoundException('Weekly challenge not found');
    }
    if (weeklyChallenge.user.id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.deleteDuplicateCurrentWeekChallenges(
      userId,
      weekStart,
      weeklyChallenge.id,
    );

    if (weeklyChallenge.category !== 'battle') {
      await this.convertToBattleChallenge(weeklyChallenge, userId, weekStart);
    }

    const updatedChallenge = await this.refreshProgress(
      userId,
      weeklyChallenge,
      weekStart,
      weekEnd,
    );

    if (updatedChallenge.finished) {
      throw new UnprocessableEntityException(
        'Weekly challenge already completed',
      );
    }

    if (updatedChallenge.completed_battles < updatedChallenge.target_battles) {
      throw new UnprocessableEntityException(
        'Not enough battles completed: ' +
          updatedChallenge.completed_battles +
          '/' +
          updatedChallenge.target_battles +
          '.',
      );
    }

    updatedChallenge.finished = true;
    updatedChallenge.finished_at = new Date();
    updatedChallenge.progression = 1;

    return this.weeklyChallengeRepository.save(updatedChallenge);
  }

  private async findUser(userId: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User ' + userId + ' not found');
    }

    return user;
  }

  private async findCurrentWeekChallenge(
    userId: number,
    weekStart: Date,
    deleteDuplicates: boolean,
  ): Promise<WeeklyChallenge | null> {
    const challenges = await this.weeklyChallengeRepository.find({
      where: {
        user: { id: userId },
        week_start: this.toDateString(weekStart),
      },
      relations: ['user'],
      order: { category: 'ASC', id: 'ASC' },
    });

    const battleChallenge = challenges.find(
      (challenge) => challenge.category === 'battle',
    );
    const currentChallenge = battleChallenge ?? challenges[0] ?? null;
    const duplicateIds = challenges
      .filter((challenge) => challenge.id !== currentChallenge?.id)
      .map((challenge) => challenge.id);

    if (deleteDuplicates && duplicateIds.length > 0) {
      await this.weeklyChallengeRepository.delete(duplicateIds);
    }

    return currentChallenge;
  }

  private async deleteDuplicateCurrentWeekChallenges(
    userId: number,
    weekStart: Date,
    keepChallengeId: number,
  ): Promise<void> {
    const challenges = await this.weeklyChallengeRepository.find({
      where: {
        user: { id: userId },
        week_start: this.toDateString(weekStart),
      },
      relations: ['user'],
    });

    const duplicateIds = challenges
      .filter((challenge) => challenge.id !== keepChallengeId)
      .map((challenge) => challenge.id);

    if (duplicateIds.length > 0) {
      await this.weeklyChallengeRepository.delete(duplicateIds);
    }
  }

  private async convertToBattleChallenge(
    challenge: WeeklyChallenge,
    userId: number,
    weekStart: Date,
  ): Promise<void> {
    const currentBattleLevel = await this.getCurrentBattleLevel(userId);
    const targetBattles = this.generateTargetBattles(
      currentBattleLevel,
      weekStart,
    );

    challenge.category = 'battle';
    challenge.target_battles = targetBattles;
    challenge.completed_battles = 0;
    challenge.progression = 0;
    challenge.finished = false;
    challenge.finished_at = null;
    challenge.description = this.buildBattleChallengeDescription(targetBattles);

    await this.weeklyChallengeRepository.save(challenge);
  }

  private async createCurrentWeekChallenge(
    user: User,
    weekStart: Date,
    weekEnd: Date,
  ): Promise<WeeklyChallenge> {
    const currentBattleLevel = await this.getCurrentBattleLevel(user.id);
    const targetBattles = this.generateTargetBattles(
      currentBattleLevel,
      weekStart,
    );

    const challenge = this.weeklyChallengeRepository.create({
      user,
      week_start: this.toDateString(weekStart),
      week_end: this.toDateString(weekEnd),
      description: this.buildBattleChallengeDescription(targetBattles),
      category: 'battle',
      target_battles: targetBattles,
      completed_battles: 0,
      progression: 0,
      finished: false,
    });

    return this.weeklyChallengeRepository.save(challenge);
  }

  private async refreshProgress(
    userId: number,
    challenge: WeeklyChallenge,
    weekStart: Date,
    weekEnd: Date,
  ): Promise<WeeklyChallenge> {
    const completedBattles = await this.countFinishedBattles(
      userId,
      weekStart,
      weekEnd,
    );

    challenge.completed_battles = completedBattles;
    const targetBattles = Math.max(1, challenge.target_battles);

    challenge.target_battles = targetBattles;
    challenge.progression = Math.min(1, completedBattles / targetBattles);

    return this.weeklyChallengeRepository.save(challenge);
  }

  private async calculateProgress(
    userId: number,
    challenge: WeeklyChallenge,
    weekStart: Date,
    weekEnd: Date,
  ): Promise<WeeklyChallenge> {
    const completedBattles = await this.countFinishedBattles(
      userId,
      weekStart,
      weekEnd,
    );
    const targetBattles = Math.max(1, challenge.target_battles);

    challenge.completed_battles = completedBattles;
    challenge.target_battles = targetBattles;
    challenge.progression = Math.min(1, completedBattles / targetBattles);

    return challenge;
  }

  private async countFinishedBattles(
    userId: number,
    weekStart: Date,
    weekEnd: Date,
  ): Promise<number> {
    const query = this.createBattleQueryForUser(userId);

    this.filterFinishedBattles(query);
    this.filterBattlesFinishedInWeek(query, weekStart, weekEnd);

    return query.getCount();
  }

  private async getCurrentBattleLevel(userId: number): Promise<number> {
    const result = await this.createBattleQueryForUser(userId)
      .select('COALESCE(MAX(battle.level), 1)', 'level')
      .getRawOne<{ level: string }>();

    return Number(result?.level ?? 1);
  }

  private createBattleQueryForUser(userId: number): SelectQueryBuilder<Battle> {
    return this.battleRepository
      .createQueryBuilder('battle')
      .innerJoin('battle.roadmap', 'roadmap')
      .innerJoin('roadmap.character', 'character')
      .innerJoin('character.user', 'user')
      .where('user.id = :userId', { userId });
  }

  private filterFinishedBattles(query: SelectQueryBuilder<Battle>): void {
    query.andWhere('battle.finished = true');
  }

  private filterBattlesFinishedInWeek(
    query: SelectQueryBuilder<Battle>,
    weekStart: Date,
    weekEnd: Date,
  ): void {
    query.andWhere(
      [
        'COALESCE(battle.finished_at, battle.updated_at) >= :weekStart',
        'COALESCE(battle.finished_at, battle.updated_at) < :weekEnd',
      ].join(' AND '),
      { weekStart, weekEnd },
    );
  }

  private generateTargetBattles(
    currentBattleLevel: number,
    weekStart: Date,
  ): number {
    const weekNumber = this.getWeekNumber(weekStart);

    if (currentBattleLevel >= 12 && weekNumber % 4 === 0) {
      return 3;
    }

    if (currentBattleLevel >= 4 && weekNumber % 2 === 0) {
      return 2;
    }

    return weekNumber % 5 === 0 ? 2 : 1;
  }

  private buildBattleChallengeDescription(targetBattles: number): string {
    return (
      'Complete ' +
      targetBattles +
      ' ' +
      (targetBattles === 1 ? 'battle' : 'battles') +
      ' this week'
    );
  }

  private getWeekNumber(date: Date): number {
    const startOfYear = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor(
      (date.getTime() - startOfYear.getTime()) / 86400000,
    );

    return Math.floor((days + startOfYear.getDay() + 6) / 7);
  }

  private getCurrentWeekWindow() {
    const weekStart = new Date();
    const day = weekStart.getDay();
    const daysSinceMonday = (day + 6) % 7;
    weekStart.setDate(weekStart.getDate() - daysSinceMonday);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    return { weekStart, weekEnd };
  }

  private toDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return year + '-' + month + '-' + day;
  }
}
