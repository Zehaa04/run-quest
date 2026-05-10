import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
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

@Module({
  imports: [
    DndModule,
    StravaModule,
    ClassesModule,
    MonstersModule,
    RacesModule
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