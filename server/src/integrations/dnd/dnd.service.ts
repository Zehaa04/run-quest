import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class DndService {
    private readonly baseUrl = 'https://www.dnd5eapi.co/api';

    constructor(private readonly httpService: HttpService) { }

    async fetchMonsters(): Promise<any> {
        try {
            const { data } = await firstValueFrom(
                this.httpService.get(`${this.baseUrl}/monsters`),
            );
            return data;
        } catch (error) {
            this.handleAxiosError(error);
        }
    }

    async fetchMonsterById(monsterId: string): Promise<any> {
        try {
            const { data } = await firstValueFrom(
                this.httpService.get(`${this.baseUrl}/monsters/${monsterId}`),
            );
            return { index: data.index, name: data.name, image: data.image, url: data.url };
        } catch (error) {
            if (error instanceof AxiosError && error.response?.status === 404) {
                throw new NotFoundException(`Monster with ID ${monsterId} not found at D&D API`);
            }
            this.handleAxiosError(error);
        }
    }

    async fetchClasses(): Promise<any> {
        try {
            const { data } = await firstValueFrom(
                this.httpService.get(`${this.baseUrl}/classes`),
            );
            return data;
        } catch (error) {
            this.handleAxiosError(error);
        }
    }

    async fetchRaces(): Promise<any> {
        try {
            const { data } = await firstValueFrom(
                this.httpService.get(`${this.baseUrl}/races`),
            );
            return data;
        } catch (error) {
            this.handleAxiosError(error);
        }
    }

    private handleAxiosError(error: unknown): never {
        if (error instanceof AxiosError) {
            throw new HttpException('External API communication failed', HttpStatus.BAD_GATEWAY);
        }
        throw error;
    }
}