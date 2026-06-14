import { Module } from '@nestjs/common';
import { ActivitiesController } from './activities.controller';
import { ActivitiesService } from './activities.service';
import {TypeOrmModule} from "@nestjs/typeorm";
import {Activity} from "./entity/activity.entity";
import {User} from "../auth/entities/user.entity";
import {Character} from "../characters/entities/character.entity";

@Module({
    imports: [
        TypeOrmModule.forFeature([Activity, User, Character]),
    ],
    controllers: [ActivitiesController],
    providers: [ActivitiesService],
    exports: [ActivitiesService],
})
export class ActivitiesModule {}
