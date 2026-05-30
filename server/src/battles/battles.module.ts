import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Battle } from './entities/battle.entity';
import { BattlesService } from './battles.service';
import { MonstersModule } from 'src/monsters/monsters.module';
import { ChallengesService } from 'src/challenge/challenges.service';
import { ChallengesModule } from 'src/challenge/challenges.module';
import { Challenge } from 'src/challenge/entities/challenge.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Battle,Challenge]),
        MonstersModule,
        ChallengesModule
    ],
    providers: [
        BattlesService,
        ChallengesService
    ],
    exports: [
        BattlesService,
    ],
})
export class BattlesModule { }
