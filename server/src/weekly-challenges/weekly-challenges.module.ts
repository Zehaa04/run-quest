import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';
import { User } from 'src/auth/entities/user.entity';
import { Battle } from 'src/battles/entities/battle.entity';
import { WeeklyChallenge } from './entities/weekly-challenge.entity';
import { WeeklyChallengesController } from './weekly-challenges.controller';
import { WeeklyChallengesService } from './weekly-challenges.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([WeeklyChallenge, User, Battle]),
    AuthModule,
  ],
  controllers: [WeeklyChallengesController],
  providers: [WeeklyChallengesService],
  exports: [WeeklyChallengesService],
})
export class WeeklyChallengesModule {}
