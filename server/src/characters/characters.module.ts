import { Module } from '@nestjs/common';
import { CharactersService } from './characters.service';
import { CharactersController } from './characters.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Character } from './entities/character.entity';
import { IsValidGameAssetConstraint } from './dto/is-valid-game-asset.decorator';
import { DndModule } from 'src/integrations/dnd/dnd.module';
import { ClassesModule } from 'src/classes/classes.module';
import { RacesModule } from 'src/races/races.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Character]),
    DndModule,
    ClassesModule,
    RacesModule,
  ],
  controllers: [CharactersController],
  providers: [
    CharactersService,
    IsValidGameAssetConstraint,
  ],
  exports: [CharactersService]
})
export class CharactersModule {}
