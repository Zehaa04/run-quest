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

@Module({
    imports: [
        TypeOrmModule.forFeature([Battle, Challenge, User]),
        MonstersModule,
        ChallengesModule,
    ],
    providers: [
        BattlesService,
        ChallengesService
    ],
    exports: [
        BattlesService,
    ],
    controllers: [BattlesController],
})
export class BattlesModule { }
