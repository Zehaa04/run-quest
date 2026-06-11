import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DndService } from './dnd.service';

@Module({
  imports: [HttpModule],
  providers: [DndService],
  exports: [DndService],
})
export class DndModule {}
