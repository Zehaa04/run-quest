import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class DndService {
    private readonly baseUrl = 'https://www.dnd5eapi.co/api';

    constructor(private readonly httpService: HttpService) { }

    async fetchMonsters() {
        const { data } = await firstValueFrom(
            this.httpService.get(`${this.baseUrl}/monsters`),
        );
        return data;
    }

    async fetchMonsterById(monsterId: string) {
        const { data } = await firstValueFrom(
            this.httpService.get(`${this.baseUrl}/monsters/${monsterId}`),
        );
        return data;
    }

    async fetchClasses() {
        const { data } = await firstValueFrom(
            this.httpService.get(`${this.baseUrl}/classes`),
        );
        return data;
    }

    async fetchRaces() {
        const { data } = await firstValueFrom(
            this.httpService.get(`${this.baseUrl}/races`),
        );
        return data;
    }
}
