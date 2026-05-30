import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Battle } from './entities/battle.entity';
import { Repository } from 'typeorm';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { MonstersService } from 'src/monsters/monsters.service';
import { BATTLE_DESCRIPTIONS } from './battle-descriptions';
import { ChallengesService } from 'src/challenges/challenges.service';

@Injectable()
export class BattlesService {
    constructor(
        @InjectRepository(Battle) private readonly battleRepository: Repository<Battle>,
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
        for(let battle of saved_battles){
            this.challengesService.createChallenge(battle.id);
            this.challengesService.createChallenge(battle.id);
            this.challengesService.createChallenge(battle.id);
        }
        return saved_battles;
    }
}