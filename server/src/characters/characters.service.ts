import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Character } from './entities/character.entity';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { BattlesService } from 'src/battles/battles.service';
import { computeEntityEtag } from 'src/common/etag';

@Injectable()
export class CharactersService {
  constructor(
    @InjectRepository(Character) private characterRepository: Repository<Character>,
    @InjectRepository(Roadmap) private roadmapRepository: Repository<Roadmap>,
    private readonly battleService: BattlesService,
  ) { }

  async create(userId: number, dto: CreateCharacterDto) {
    await this.characterRepository.update(
        { user: { id: userId }, active: true },
        { active: false }
    );

    const characterEntity = this.characterRepository.create({
      ...dto,
      user: { id: userId },
      active: true,
      image: `${dto.sex}_${dto.race}_${dto.class}.png`,
    });

    const savedCharacter = await this.characterRepository.save(characterEntity);

    const roadmap = this.roadmapRepository.create({ character: savedCharacter });
    await this.roadmapRepository.save(roadmap);
    await this.battleService.createStarterBattle(roadmap);

    const finalCharacter = await this.characterRepository.findOne({
      where: { id: savedCharacter.id },
      relations: ['roadmap'],
    });

    if (!finalCharacter) {
      throw new InternalServerErrorException('Character could not be verified after creation');
    }

    return finalCharacter;
  }

  async findAll(userId: number) {
    await this.ensureActiveCharacter(userId);

    const characters = await this.characterRepository.find({
      where: { user: { id: userId } },
      relations: ['roadmap', 'roadmap.current_battle']
    });

    return characters.map((character) => ({
      ...character,
      roadmap_level: character.roadmap?.current_battle?.level ?? null,
    }));
  }

  async findOne(userId: number, characterId: number) {
    const character = await this.characterRepository.findOne({
      where: { id: characterId },
      relations: ['roadmap', 'user', 'roadmap.current_battle']
    });
    if (!character) throw new NotFoundException(`Character not found`);
    if (character.user.id !== userId) throw new ForbiddenException(`Access denied`);

    return { ...character, roadmap_level: character.roadmap?.current_battle?.level ?? null };
  }

  async update(userId: number, characterId: number, updateCharacterDto: UpdateCharacterDto, ifMatch?: string) {
    const character = await this.characterRepository.findOne({
      where: { id: characterId },
      relations: ['user']
    });

    if (!character) throw new NotFoundException(`Character not found`);
    if (character.user.id !== userId) throw new ForbiddenException(`Access denied`);
    if (ifMatch && ifMatch !== computeEntityEtag(character)) {
      throw new PreconditionFailedException('Character was modified by another request, please reload it');
    }

    if (updateCharacterDto.active === true) {
      return this.activate(userId, characterId);
    }

    if (updateCharacterDto.name) character.name = updateCharacterDto.name;
    if (updateCharacterDto.sex) character.sex = updateCharacterDto.sex;
    if (updateCharacterDto.race) character.race = updateCharacterDto.race;
    if (updateCharacterDto.class) character.class = updateCharacterDto.class;

    character.image = `${character.sex}_${character.race}_${character.class}.png`;

    return this.characterRepository.save(character);
  }

  async remove(userId: number, characterId: number) {
    const character = await this.characterRepository.findOne({
      where: { id: characterId },
      relations: ['user']
    });

    if (!character) throw new NotFoundException(`Character not found`);
    if (character.user.id !== userId) throw new ForbiddenException(`Access denied`);

    await this.characterRepository.remove(character);
    await this.ensureActiveCharacter(userId);
  }

  async activate(userId: number, characterId: number) {
    const character = await this.characterRepository.findOne({
      where: { id: characterId },
      relations: ['user']
    });

    if (!character) throw new NotFoundException(`Character not found`);
    if (character.user.id !== userId) throw new ForbiddenException(`Access denied`);
    if (character.active) throw new ConflictException('Character is already active');

    await this.characterRepository.update(
        { user: { id: userId } },
        { active: false }
    );
    await this.characterRepository.update(characterId, { active: true });

    return this.findOne(userId, characterId);
  }

  private async ensureActiveCharacter(userId: number): Promise<void> {
    const activeCharacters = await this.characterRepository.find({
      where: { user: { id: userId }, active: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });

    if (activeCharacters.length === 1) {
      return;
    }

    const fallbackCharacter = activeCharacters[0] ?? await this.characterRepository.findOne({
      where: { user: { id: userId } },
      order: { created_at: 'DESC', id: 'DESC' },
    });

    if (!fallbackCharacter) {
      return;
    }

    await this.characterRepository.update(
      { user: { id: userId } },
      { active: false }
    );
    await this.characterRepository.update(fallbackCharacter.id, { active: true });
  }
}
