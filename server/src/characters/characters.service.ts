import { Injectable } from '@nestjs/common';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Character } from './entities/character.entity';

@Injectable()
export class CharactersService {
  constructor(
    @InjectRepository(Character) private characterRepository: Repository<Character>,
  ) { }

  async create(userId: number, dto: CreateCharacterDto) {
    if (!userId) {
      throw new Error('No user ID provided');
    }

    await this.characterRepository.update(
      { userId: userId, active: true },
      { active: false }
    );

    const newCharacter = this.characterRepository.create({
      ...dto,
      userId: userId,
      active: true,
      image: dto.sex + '_' + dto.race + '_' + dto.class + '.png'
    });

    return this.characterRepository.save(newCharacter);
  }

  findAll() {
    return `This action returns all characters`;
  }

  findOne(id: number) {
    return `This action returns a #${id} character`;
  }

  update(id: number, dto: UpdateCharacterDto) {
    return `This action updates a #${id} character`;
  }

  remove(id: number) {
    return `This action removes a #${id} character`;
  }
}
