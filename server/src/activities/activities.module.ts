import { Module, forwardRef } from '@nestjs/common';
import { ActivitiesController } from './activities.controller';
import { ActivitiesService } from './activities.service';
import {TypeOrmModule} from "@nestjs/typeorm";
import {Activity} from "./entity/activity.entity";
import {User} from "../auth/entities/user.entity";
import {Character} from "../characters/entities/character.entity";
import { Battle } from '../battles/entities/battle.entity';
import {BattlesModule} from "../battles/battles.module";
import {ChallengesModule} from "../challenges/challenges.module";
import { StravaModule } from '../integrations/strava/strava.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Activity, User, Character, Battle]),
        BattlesModule,
        ChallengesModule,
        forwardRef(() => StravaModule),
    ],
    controllers: [ActivitiesController],
    providers: [ActivitiesService],
    exports: [ActivitiesService],
})
export class ActivitiesModule {}