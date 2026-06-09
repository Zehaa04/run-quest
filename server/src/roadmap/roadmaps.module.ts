import { Module } from '@nestjs/common';
import { RoadmapsService } from './roadmaps.service';
import { RoadmapsController } from './roadmaps.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Character } from 'src/characters/entities/character.entity';
import { Roadmap } from './entities/roadmap.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Roadmap, Character]),
  ],
  controllers: [RoadmapsController],
  providers: [RoadmapsService],
  exports: [
    RoadmapsService,
  ],
})
export class RoadmapsModule { }
