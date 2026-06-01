import { ConflictException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Battle } from './entities/battle.entity';
import { Repository } from 'typeorm';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { MonstersService } from 'src/monsters/monsters.service';
import { BATTLE_DESCRIPTIONS } from './battle-descriptions';
import { ChallengesService } from 'src/challenges/challenges.service';
import { Challenge } from 'src/challenges/entities/challenge.entity';

@Injectable()
export class BattlesService {
    constructor(
        @InjectRepository(Battle) private readonly battleRepository: Repository<Battle>,
        @InjectRepository(Challenge) private readonly challengeRepository: Repository<Challenge>,
        @InjectRepository(Roadmap) private readonly roadmapRepository: Repository<Roadmap>,

        private readonly monstersService: MonstersService,
        private readonly challengesService: ChallengesService,
    ) { }

    getRandomDescription(): string {
        const randomIndex = Math.floor(Math.random() * BATTLE_DESCRIPTIONS.length);
        return BATTLE_DESCRIPTIONS[randomIndex];
    }

    async createStarterBattles(roadmap: Roadmap): Promise<Battle[]> {
        const battleData = [
            { level: 1, total_distance: 3.0 },
            { level: 2, total_distance: 2.0 },
            { level: 3, total_distance: 1.5 },
        ];

        // current battle in roadmap auf das erste battlke aus starter setzen
        const battles = await Promise.all(battleData.map(async (data) => {
            const randomMonster = await this.monstersService.getRandomMonster();

            return this.battleRepository.create({
                level: data.level,
                monster_id: randomMonster.index,
                description: this.getRandomDescription(),
                total_distance: data.total_distance,
                roadmap: roadmap,
            });
        }));

        const saved_battles = await this.battleRepository.save(battles);

        await this.roadmapRepository.update(
            { id: saved_battles[0].roadmap.id },
            { current_battle: saved_battles[0] }
        );

        for (let battle of saved_battles) {
            this.challengesService.createBattleChallenges(battle.id);
        }
        return saved_battles;
    }

    async createBattle(roadmap: Roadmap): Promise<Battle> {
        const randomMonster = await this.monstersService.getRandomMonster();

        const athleteLevel = roadmap.character.user.athlete_level;
        const baseDistance = Math.random() * 14 + 1;
        const distanceToMob = baseDistance * (1 + athleteLevel);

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
            throw new NotFoundException(`Battle mit ID ${battleId} nicht gefunden`);
        }

        if (battle.finished) {
            throw new ConflictException(`Battle with ID ${battleId} already completed`);
        }

        const challenges = await this.challengeRepository.find({
            where: { battle: { id: battleId } }
        });

        const completedChallenges = challenges.filter(c => c.finished).length;
        const totalChallenges = challenges.length;

        if (completedChallenges < 2) {
            throw new ConflictException(`Not enough challenges completed: ${completedChallenges}/${totalChallenges}. 2 at least.`);
        }

        battle.finished = true;
        this.battleRepository.save(battle);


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
}