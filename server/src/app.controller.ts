import { Controller, Get, Version, VERSION_NEUTRAL } from '@nestjs/common';
import { toResource } from 'src/common/hypermedia';
import { AppService } from './app.service';

@Controller()
export class AppController {
    constructor(private readonly appService: AppService) {}
    @Version(VERSION_NEUTRAL)
    @Get()
    getHello() {
      return toResource(
          { message: this.appService.getHello() },
          {
              self: '/',
              login: { href: '/v1/auth/token', method: 'POST' },
              monsters: '/v1/monsters',
              races: '/v1/races',
              classes: '/v1/classes',
              profile: '/v1/users/me',
              characters: '/v1/characters',
              activities: '/v1/activities',
              weeklychallenges: '/v1/weekly-challenges',
          },
      );
    }
}
