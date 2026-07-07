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
  Res, Header, HttpCode, Headers
} from '@nestjs/common';
import * as express from 'express';
import { CharactersService } from './characters.service';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import { toResource } from 'src/common/hypermedia';
import { computeEntityEtag } from 'src/common/etag';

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

    res.setHeader('Location', `/v1/characters/${characterResource.id}`);

    return characterResource;
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findAll(@Req() req) {
    const userId = req.user.id;
    const characters = await this.charactersService.findAll(userId);

    return toResource(
        {
          total: characters.length,
          _embedded: {
            characters: characters.map((character: any) => this.toCharacterResource(character)),
          },
        },
        {
          self: '/v1/characters',
          create: { href: '/v1/characters', method: 'POST' },
        },
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  async findOne(
      @Param('id') id: number,
      @Req() req,
      @Res({ passthrough: true }) res: express.Response,
  ) {
    const userId = req.user.id;
    const character = await this.charactersService.findOne(userId, +id);

    // nicht für caching sondern if-match bei späterer patch anfrage
    res.setHeader('ETag', computeEntityEtag(character));

    return this.toCharacterResource(character);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
      @Param('id') id: number,
      @Body() updateCharacterDto: UpdateCharacterDto,
      @Headers('if-match') ifMatch: string | undefined,
      @Req() req,
      @Res({ passthrough: true }) res: express.Response,
  ) {
    const userId = req.user.id;
    const character = await this.charactersService.update(userId, +id, updateCharacterDto, ifMatch);

    res.setHeader('ETag', computeEntityEtag(character));

    return this.toCharacterResource(character);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  async remove(@Param('id') id: number, @Req() req) {
    const userId = req.user.id;
    await this.charactersService.remove(userId, +id);
  }

  private toCharacterResource(character: any) {
    return toResource(character, this.characterLinks(character));
  }

  private characterLinks(character: any) {
    const battles = character.roadmap?.current_battle?.id
      ? "/v1/battles/" + character.roadmap.current_battle.id
      : undefined;

    return {
      self: "/v1/characters/" + character.id,
      collection: "/v1/characters",
      roadmap: character.roadmap?.id ? "/v1/roadmaps/" + character.roadmap.id : undefined,
      battles: character.active ? battles : undefined,
      activate: !character.active
          ? { href: "/v1/characters/" + character.id, method: "PATCH" }
          : undefined,
      update: { href: "/v1/characters/" + character.id, method: "PATCH" },
      delete: { href: "/v1/characters/" + character.id, method: "DELETE" },
    };
  }
}
