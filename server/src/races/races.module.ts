import { Module } from '@nestjs/common';
import { RacesService } from './races.service';
import { RacesController } from './races.controller';
import { DndModule } from 'src/integrations/dnd/dnd.module';

@Module({
  imports: [DndModule],
  providers: [RacesService],
  controllers: [RacesController],
  exports: [RacesService],
})
export class RacesModule { }
