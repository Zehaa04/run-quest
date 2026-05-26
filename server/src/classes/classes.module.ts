import { Module } from '@nestjs/common';
import { ClassesController } from './classes.controller';
import { DndModule } from 'src/integrations/dnd/dnd.module';
import { ClassesService } from './classes.service';

@Module({
    imports: [DndModule],
    controllers: [ClassesController],
    providers: [ClassesService],
    exports: [ClassesService],
})
export class ClassesModule { }
