import { Controller, Get } from '@nestjs/common';
import { toResource } from 'src/common/hypermedia';
import { AppService } from './app.service';

@Controller()
export class AppController {
    constructor(private readonly appService: AppService) {}
    @Get()
    getHello() {
      return toResource(
          { message: this.appService.getHello() },
          {
              self: '/',
              googleLogin: { href: '/auth/google/token', method: 'POST' },
              monsters: '/monsters',
              races: '/races',
              classes: '/classes',
              profile: '/users/me',
              characters: '/characters',
              activities: '/activities',
              weeklychallenges: '/weekly-challenges',
          },
      );
    }
}
