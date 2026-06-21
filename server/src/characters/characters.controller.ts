import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  HttpCode,
  Res, Header
} from '@nestjs/common';
import * as express from 'express';
import { CharactersService } from './characters.service';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toCollection, toResource } from 'src/common/hypermedia';

@Controller('characters')
export class CharactersController {
  constructor(private readonly charactersService: CharactersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
      @Body() createCharacterDto: CreateCharacterDto,
      @Req() req,
      @Res({ passthrough: true }) res: express.Response
  ): Promise<any> {
    const userId = req.user.id;

    const character = await this.charactersService.create(userId, createCharacterDto);
    const characterResource = this.toCharacterResource(character);

    res.setHeader('Location', `/characters/${characterResource.id}`);

    return characterResource;
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findAll(@Req() req) {
    const userId = req.user.id;
    const characters = await this.charactersService.findAll(userId);

    return toCollection(characters, (character: any) => this.characterLinks(character));
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findOne(@Param('id') id: number, @Req() req) {
    const userId = req.user.id;
    const character = await this.charactersService.findOne(userId, +id);

    return this.toCharacterResource(character);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: number, @Body() updateCharacterDto: UpdateCharacterDto, @Req() req) {
    const userId = req.user.id;
    const character = await this.charactersService.update(userId, +id, updateCharacterDto);

    return this.toCharacterResource(character);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: number, @Req() req) {
    const userId = req.user.id;
    return this.charactersService.remove(userId, +id);
  }

  @Post(':id/activate')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async activate(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;
    const character = await this.charactersService.activate(userId, +id);

    return this.toCharacterResource(character);
  }

  private toCharacterResource(character: any) {
    return toResource(character, this.characterLinks(character));
  }

  private characterLinks(character: any) {
    const battles = character.roadmap?.current_battle?.id
      ? "/battles/" + character.roadmap.current_battle.id
      : undefined;

    return {
      self: "/characters/" + character.id,
      collection: "/characters",
      roadmap: character.roadmap?.id ? "/roadmaps/" + character.roadmap.id : undefined,
      battles: character.active ? battles : undefined,
      activate: !character.active ? { href: "/characters/" + character.id + "/activate", method: "POST" } : undefined,
      update: { href: "/characters/" + character.id, method: "PATCH" },
      delete: { href: "/characters/" + character.id, method: "DELETE" },
    };
  }
}
