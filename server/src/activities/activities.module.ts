import { Module } from '@nestjs/common';
import { ActivitiesController } from './activities.controller';
import { ActivitiesService } from './activities.service';
import {TypeOrmModule} from "@nestjs/typeorm";
import {Activity} from "./entity/activity.entity";

@Module({
    imports: [
        TypeOrmModule.forFeature([Activity]),
    ],
    controllers: [ActivitiesController],
    providers: [ActivitiesService],
    exports: [ActivitiesService],
})
export class ActivitiesModule {}
