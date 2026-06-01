import { Module } from '@nestjs/common';
import { RoadmapService } from './roadmap.service';
import { RoadmapController } from './roadmap.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Character } from 'src/characters/entities/character.entity';
import { Roadmap } from './entities/roadmap.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Roadmap, Character]),
  ],
  controllers: [RoadmapController],
  providers: [RoadmapService],
  exports: [
    RoadmapService,
  ],
})
export class RoadmapModule { }
