import {Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, HttpCode} from '@nestjs/common';
import { CharactersService } from './characters.service';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';

@Controller('characters')
export class CharactersController {
  constructor(private readonly charactersService: CharactersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createCharacterDto: CreateCharacterDto, @Req() req) {
    const userId = req.user.id;

    return this.charactersService.create(userId, createCharacterDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Req() req) {
    const userId = req.user.id;

    return this.charactersService.findAll(userId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: number, @Req() req) {
    const userId = req.user.id;
    return this.charactersService.findOne(userId, +id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: number, @Body() updateCharacterDto: UpdateCharacterDto, @Req() req) {
    const userId = req.user.id;
    return this.charactersService.update(userId, +id, updateCharacterDto);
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
    return this.charactersService.activate(userId, +id);
  }
}
