import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { User } from './auth/user.entity';
import { RefreshTokenEntity } from './auth/refresh-token.entity';
import { DndModule } from './integrations/dnd/dnd.module';
import { StravaModule } from './integrations/strava/strava.module';
import { ClassesModule } from './classes/classes.module';
import { ClassesService } from './classes/classes.service';
import { ClassesController } from './classes/classes.controller';
import { RacesModule } from './races/races.module';
import { RacesService } from './races/races.service';
import { RacesController } from './races/races.controller';
import { MonstersModule } from './monsters/monsters.module';
import { MonstersController } from './monsters/monsters.controller';
import { MonstersService } from './monsters/monsters.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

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
      }),
    }),

    AuthModule,
    DndModule,
    StravaModule,
    ClassesModule,
    MonstersModule,
    RacesModule,
    StravaModule
  ],
  controllers: [
    AppController,
    ClassesController,
    MonstersController,
    RacesController
  ],
  providers: [
    AppService,
    ClassesService,
    MonstersService,
    RacesService
  ],
})
export class AppModule { }