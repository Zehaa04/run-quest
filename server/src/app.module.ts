import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DndModule } from './integrations/dnd/dnd.module';
import { MonstersModule } from './monsters/monsters.module';

@Module({
  imports: [DndModule, MonstersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
