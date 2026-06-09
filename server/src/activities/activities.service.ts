import {Injectable, NotFoundException} from '@nestjs/common';
import {Activity} from "./entity/activity.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

@Injectable()
export class ActivitiesService {
  constructor(
      @InjectRepository(Activity) private activityRepository: Repository<Activity>,
  ) { }

  async findAll(userId: number): Promise<Activity[]> {
    return this.activityRepository.find({
      where: {
        user: { id: userId }
      }
    });
  }

  async findOne(userId: number, id: string): Promise<Activity> {
    const activity = await this.activityRepository.findOne({
      where: {
        id,
        user: { id: userId }
      }
    });

    if (!activity) {
      throw new NotFoundException(`Activity #${id} not found`);
    }

    return activity;
  }
}
