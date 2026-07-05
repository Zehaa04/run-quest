import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/auth/entities/user.entity';
import { Character } from 'src/characters/entities/character.entity';
import { Battle } from 'src/battles/entities/battle.entity';
import { Challenge } from 'src/challenges/entities/challenge.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Character, Battle, Challenge]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
