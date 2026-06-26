import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { DndModule } from './integrations/dnd/dnd.module';
import { StravaModule } from './integrations/strava/strava.module';
import { ClassesModule } from './classes/classes.module';
import { RacesModule } from './races/races.module';
import { MonstersModule } from './monsters/monsters.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CharactersModule } from './characters/characters.module';
import { CacheModule } from '@nestjs/cache-manager';
import { RoadmapsModule } from './roadmap/roadmaps.module';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import { BattlesModule } from './battles/battles.module';
import { ChallengesModule } from './challenges/challenges.module';
import {ActivitiesModule} from "./activities/activities.module";
import { UsersModule } from './users/users.module';
import { WeeklyChallengesModule } from './weekly-challenges/weekly-challenges.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'my_user'),
        password: config.get<string>('DB_PASSWORD', 'my_password'),
        database: config.get<string>('DB_DATABASE', 'my_database'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true, //false in prod
        timezone: 'Europe/Berlin',
        namingStrategy: new SnakeNamingStrategy(),
      }),
    }),

    CacheModule.register({
      isGlobal: true,
      ttl: 86400 * 1000, // 1 tag in ms
    }),

    AuthModule,
    ActivitiesModule,
    UsersModule,
    DndModule,
    StravaModule,
    ClassesModule,
    MonstersModule,
    RacesModule,
    CharactersModule,
    RoadmapsModule,
    BattlesModule,
    ChallengesModule,
    WeeklyChallengesModule,
  ],
  controllers: [
    AppController
  ],
  providers: [
    AppService
  ],
})
export class AppModule { }