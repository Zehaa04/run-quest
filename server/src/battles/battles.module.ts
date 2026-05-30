import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Battle } from './entities/battle.entity';
import { BattlesService } from './battles.service';
import { MonstersModule } from 'src/monsters/monsters.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Battle]),
        MonstersModule,
    ],
    providers: [
        BattlesService,
    ],
    exports: [
        BattlesService,
    ],
})
export class BattlesModule { }
