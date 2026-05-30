import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StravaController } from './strava.controller';
import { StravaService } from './strava.service';
import { StravaTokenService } from './strava-token.service';
import { RefreshToken } from '../../auth/refresh-token.entity';
import { User } from '../../auth/user.entity';
import { Activity } from 'src/activities/entity/activity.entity';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    TypeOrmModule.forFeature([RefreshToken, User, Activity]),
  ],
  controllers: [StravaController],
  providers: [StravaService, StravaTokenService],
  exports: [StravaService, StravaTokenService],
})
export class StravaModule {}