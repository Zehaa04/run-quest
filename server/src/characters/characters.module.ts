import { Module } from '@nestjs/common';
import { CharactersService } from './characters.service';
import { CharactersController } from './characters.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Character } from './entities/character.entity';
import { IsValidGameAssetConstraint } from './dto/is-valid-game-asset.decorator';
import { DndModule } from 'src/integrations/dnd/dnd.module';
import { ClassesModule } from 'src/classes/classes.module';
import { RacesModule } from 'src/races/races.module';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { BattlesModule } from 'src/battles/battles.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Character, Roadmap]),
    DndModule,
    ClassesModule,
    RacesModule,
    BattlesModule,
  ],
  controllers: [CharactersController],
  providers: [
    CharactersService,
    IsValidGameAssetConstraint,
  ],
  exports: [CharactersService]
})
export class CharactersModule {}
