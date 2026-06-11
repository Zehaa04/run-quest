import { Module } from '@nestjs/common';
import { MonstersController } from './monsters.controller';
import { DndModule } from '../integrations/dnd/dnd.module';
import { MonstersService } from './monsters.service';

@Module({
  imports: [DndModule],
  controllers: [MonstersController],
  providers: [MonstersService],
  exports: [MonstersService],
})
export class MonstersModule { }
