import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StravaController } from './strava.controller';
import { StravaService } from './strava.service';
import { StravaTokenService } from './strava-token.service';
import { RefreshToken } from '../../auth/entities/refresh-token.entity';
import { User } from '../../auth/entities/user.entity';
import { Activity } from 'src/activities/entity/activity.entity';
import { ActivitiesModule } from "../../activities/activities.module";
import { BattlesModule } from 'src/battles/battles.module';
import { CharactersModule } from 'src/characters/characters.module';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    TypeOrmModule.forFeature([RefreshToken, User, Activity]),
    forwardRef(() => ActivitiesModule),
    BattlesModule,
    CharactersModule,
  ],
  controllers: [StravaController],
  providers: [StravaService, StravaTokenService],
  exports: [StravaService, StravaTokenService],
})
export class StravaModule {}