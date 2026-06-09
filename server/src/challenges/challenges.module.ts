import { Module } from '@nestjs/common';
import { Challenge } from './entities/challenge.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChallengesController } from './challenges.controller';
import { ChallengesService } from './challenges.service';
import { Battle } from 'src/battles/entities/battle.entity';
import { User } from 'src/auth/entities/user.entity';
import { AuthModule } from 'src/auth/auth.module';
@Module({
  controllers: [ChallengesController],
  providers: [ChallengesService],
  imports: [
    TypeOrmModule.forFeature([Challenge, Battle, User]),
    AuthModule,
  ],
  exports: [
    ChallengesService,
  ],
})
export class ChallengesModule { }
