import { Module } from '@nestjs/common';
import { Challenge} from './entities/challenge.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChallengesController } from './challenges.controller';
import { ChallengesService } from './challenges.service';
import { Battle } from 'src/battles/entities/battle.entity';
@Module({
  controllers: [ChallengesController],
  providers: [ChallengesService],
  imports: [
   TypeOrmModule.forFeature([Challenge, Battle]),
  ],
})
export class ChallengesModule {}
