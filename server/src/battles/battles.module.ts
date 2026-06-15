import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Battle } from './entities/battle.entity';
import { BattlesService } from './battles.service';
import { MonstersModule } from 'src/monsters/monsters.module';
import { ChallengesService } from 'src/challenges/challenges.service';
import { ChallengesModule } from 'src/challenges/challenges.module';
import { Challenge } from 'src/challenges/entities/challenge.entity';
import { User } from 'src/auth/entities/user.entity';
import { BattlesController } from './battles.controller';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { Activity } from 'src/activities/entity/activity.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Battle, Challenge, User, Roadmap, Activity]),
        MonstersModule,
        ChallengesModule,
    ],
    providers: [
        BattlesService,
        ChallengesService,
    ],
    controllers: [BattlesController],
    exports: [
        BattlesService,
    ],
})
export class BattlesModule { }