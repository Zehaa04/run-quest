import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Battle } from './entities/battle.entity';
import { Repository } from 'typeorm';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { MonstersService } from 'src/monsters/monsters.service';
import { BATTLE_DESCRIPTIONS } from './battle-descriptions';
import { ChallengesService } from 'src/challenges/challenges.service';
import { Challenge } from 'src/challenges/entities/challenge.entity';
import { Activity } from 'src/activities/entity/activity.entity';

@Injectable()
export class BattlesService {
    constructor(
        @InjectRepository(Battle) private readonly battleRepository: Repository<Battle>,
        @InjectRepository(Challenge) private readonly challengeRepository: Repository<Challenge>,
        @InjectRepository(Roadmap) private readonly roadmapRepository: Repository<Roadmap>,
        @InjectRepository(Activity) private readonly activityRepository: Repository<Activity>,

        private readonly monstersService: MonstersService,
        private readonly challengesService: ChallengesService,
    ) { }

    getRandomDescription(): string {
        const randomIndex = Math.floor(Math.random() * BATTLE_DESCRIPTIONS.length);
        return BATTLE_DESCRIPTIONS[randomIndex];
    }

    async createStarterBattle(roadmap: Roadmap): Promise<Battle> {
        const randomMonster = await this.monstersService.getRandomMonster();
        const battle = this.battleRepository.create({
            level: 1,
            monster_id: randomMonster.index,
            description: this.getRandomDescription(),
            total_distance: 1500,
            roadmap: roadmap,
        });
        const saved = await this.battleRepository.save(battle);
        await this.roadmapRepository.update(
            { id: saved.roadmap.id },
            { current_battle: saved }
        );
        await this.challengesService.createBattleChallenges(saved.id);
        return saved;
    }

    async createBattle(roadmap: Roadmap): Promise<Battle> {
        const randomMonster = await this.monstersService.getRandomMonster();

        const athleteLevel = roadmap.character.user.athlete_level;
        const baseDistance = (Math.random() * 14 + 1) * 1000;
        const distanceToMob = baseDistance * (1 + athleteLevel * 0.005);

        const nextLevel = roadmap.battles.length + 1;

        const battle = this.battleRepository.create({
            level: nextLevel,
            monster_id: randomMonster.index,
            description: this.getRandomDescription(),
            total_distance: distanceToMob,
            roadmap: roadmap,
            progression: 0,
            finished: false,
        });

        const savedBattle = await this.battleRepository.save(battle);

        await this.roadmapRepository.update(
            { id: savedBattle.roadmap.id },
            { current_battle: savedBattle }
        );

        await this.challengesService.createBattleChallenges(savedBattle.id);

        return savedBattle;
    }

    async findOne(userId: number, battleId: number): Promise<Battle> {
        const battle = await this.battleRepository.findOne({
            where: {
                id: battleId,
                roadmap: {
                    character: {
                        user: { id: userId }
                    }
                }
            },
            relations: ['roadmap', 'challenges', 'roadmap.character', 'roadmap.character.user']
        });

        if (!battle) {
            throw new NotFoundException(`Battle ${battleId} not found`);
        }

        return battle;
    }

    async finishBattle(userId: number, battleId: number): Promise<{
        success: boolean;
        message: string;
        battle?: Battle;
        nextBattle?: Battle;
    }> {
        const battle = await this.battleRepository.findOne({
            where: {
                id: battleId,
                roadmap: {
                    character: {
                        user: { id: userId }
                    }
                }
            },
            relations: ['roadmap', 'roadmap.battles', 'roadmap.character', 'roadmap.character.user']
        });

        if (!battle) {
            throw new NotFoundException(`Battle ${battleId} not found`);
        }

        if (battle.finished) {
            throw new UnprocessableEntityException(`Battle with ID ${battleId} already completed`);
        }

        const challenges = await this.challengeRepository.find({
            where: { battle: { id: battleId } }
        });

        const completedChallenges = challenges.filter(c => c.finished).length;
        const totalChallenges = challenges.length;

        if (completedChallenges < 2) {
            throw new UnprocessableEntityException(`Not enough challenges completed: ${completedChallenges}/${totalChallenges}. 2 at least.`);
        }

        if (battle.progression < battle.total_distance) {
            const remaining = battle.total_distance - battle.progression;
            throw new UnprocessableEntityException(
                `Distance not covered: ${battle.progression}/${battle.total_distance}m completed, ${remaining}m remaining.`
            );
        }

        battle.finished = true;
        battle.finished_at = new Date();
        await this.battleRepository.save(battle);

        const roadmap = await this.roadmapRepository.findOne({
            where: { id: battle.roadmap.id },
            relations: ['battles', 'battles.roadmap']
        });
        const nextBattle = roadmap?.battles.find(b => b.level === battle.level + 1) || false;

        if (!nextBattle) {
            const newNextBattle = await this.createBattle(battle.roadmap);

            return {
                success: true,
                message: "Battle successfully finished",
                battle: battle,
                nextBattle: newNextBattle,
            };
        }

        await this.roadmapRepository.update(
            { id: nextBattle.roadmap.id },
            { current_battle: nextBattle }
        );

        return {
            success: true,
            message: "Battle successfully finished",
            battle: battle,
            nextBattle: nextBattle,
        };
    }

    async recalculateProgression(userId: number): Promise<void> {
        const roadmap = await this.roadmapRepository.findOne({
            where: {
                character: {
                    user: { id: userId },
                    active: true,
                },
            },
            relations: ['current_battle'],
        });

        if (!roadmap?.current_battle) return;

        const battle = roadmap.current_battle;

        const result = await this.activityRepository
            .createQueryBuilder('activity')
            .select('COALESCE(SUM(activity.distance), 0)', 'total')
            .innerJoin('activity.user', 'user')
            .where('user.id = :userId', { userId })
            .andWhere('activity.start_date_local >= :since', { since: battle.created_at })
            .getRawOne();

        const progression = parseFloat(result?.total ?? '0');

        await this.battleRepository.update(battle.id, {
            progression,
        });
    }
}