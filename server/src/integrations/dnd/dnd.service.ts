import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class DndService {
    constructor(private readonly httpService: HttpService) {}

    async fetchMonsters() {
        const { data } = await firstValueFrom(
        this.httpService.get('https://www.dnd5eapi.co/api/monsters'),
        );
        return data;
    }
}
