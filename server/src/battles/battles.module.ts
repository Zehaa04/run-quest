import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Battle } from './entities/battle.entity';
import { BattlesService } from './battles.service';
import { MonstersModule } from 'src/monsters/monsters.module';
import { ChallengesService } from 'src/challenges/challenges.service';
import { ChallengesModule } from 'src/challenges/challenges.module';
import { Challenge } from 'src/challenges/entities/challenge.entity';
import { User } from 'src/auth/user.entity';
import { BattlesController } from './battles.controller';
import { RoadmapService } from 'src/roadmap/roadmap.service';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Battle, Challenge, User, Roadmap]),
        MonstersModule,
        ChallengesModule,
    ],
    providers: [
        BattlesService,
        ChallengesService,
        RoadmapService,
    ],
    exports: [
        BattlesService,
    ],
    controllers: [BattlesController],
})
export class BattlesModule { }
