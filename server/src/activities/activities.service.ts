import {Injectable, NotFoundException, UnauthorizedException} from '@nestjs/common';
import {Activity} from "./entity/activity.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import {User} from "../auth/entities/user.entity";

@Injectable()
export class ActivitiesService {
  constructor(
      @InjectRepository(Activity) private activityRepository: Repository<Activity>,
      @InjectRepository(User) private userRepository: Repository<User>,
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

  async updateAthleteLevel(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId }
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    const runs = await this.activityRepository.find({
      where: {
        user: { id: userId }
      }
    });

    if (!runs || runs.length === 0) {
      return { score: 0, label: "Beginner" };
    }

    const sortedRuns = [...runs]
        .sort((a, b) => new Date(b.start_date_local).getTime() - new Date(a.start_date_local).getTime())
        .slice(0, 10);

    let totalScore = 0;

    for (const run of sortedRuns) {
      const paceScore = Math.min(100, (run.average_speed / 5.0) * 100);
      const distScore = Math.min(100, (run.distance / 20000) * 100);
      const runScore = (paceScore + distScore) / 2;
      totalScore += runScore;
    }

    const finalScore = Math.round(totalScore / sortedRuns.length);

    let label = "Beginner";
    if (finalScore > 25) label = "Casual Runner";
    if (finalScore > 50) label = "Advanced";
    if (finalScore > 75) label = "Expert";

    user.athlete_level = finalScore;
    await this.userRepository.save(user);

    return { score: finalScore, label };
  }
}
