import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ChallengesService } from './challenges.service';
@Controller('challenges')
export class ChallengesController {
    constructor(private readonly challengeService: ChallengesService) {}
    
  
}
