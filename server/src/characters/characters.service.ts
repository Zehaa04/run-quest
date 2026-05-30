import { Injectable } from '@nestjs/common';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Character } from './entities/character.entity';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { BattlesService } from 'src/battles/battles.service';

@Injectable()
export class CharactersService {
  constructor(
    @InjectRepository(Character) private characterRepository: Repository<Character>,
    @InjectRepository(Roadmap) private roadmapRepository: Repository<Roadmap>,
    private readonly battleService: BattlesService,
  ) { }

  async create(userId: number, dto: CreateCharacterDto) {
    if (!userId) {
      throw new Error('No user ID provided');
    }
    
    await this.characterRepository.update(
      { user: { id: userId }, active: true },
      { active: false }
    );
    
    const characterEntity = this.characterRepository.create({
      ...dto,
      user: { id: userId },
      active: true,
      image: `${dto.sex}_${dto.race}_${dto.class}.png`
    });
    
    const savedCharacter = await this.characterRepository.save(characterEntity);
    
    const roadmap = this.roadmapRepository.create({
      character: savedCharacter,
    });
    await this.roadmapRepository.save(roadmap);

    await this.battleService.createStarterBattles(roadmap);
    
    return await this.characterRepository.findOne({
      where: { id: savedCharacter.id },
      relations: ['roadmap'],
    });
  }

  async findAll(userId: number) {
    return await this.characterRepository.find({
      where: {
        user: { id: userId }
      }
    });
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
