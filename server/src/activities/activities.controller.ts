import {Controller, Get, Param, Req, UseGuards} from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import {JwtAuthGuard} from "../auth/guards/jwt-auth-guard";

@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Req() req: any) {
    const userId = req.user.id;

    return this.activitiesService.findAll(userId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;

    return this.activitiesService.findOne(userId, id);
  }
}
