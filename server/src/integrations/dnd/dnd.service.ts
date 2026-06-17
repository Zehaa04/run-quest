    import {
        HttpException,
        HttpStatus,
        Inject,
        Injectable,
        NotFoundException
    } from '@nestjs/common';
    import { HttpService } from '@nestjs/axios';
    import { CACHE_MANAGER } from '@nestjs/cache-manager';
    import type { Cache } from 'cache-manager';
    import { firstValueFrom } from 'rxjs';
    import { AxiosError } from 'axios';

    @Injectable()
    export class DndService {
        private readonly baseUrl = 'https://www.dnd5eapi.co/api';

        constructor(
            private readonly httpService: HttpService,
            @Inject(CACHE_MANAGER) private cacheManager: Cache
        ) { }

        async fetchMonsters(): Promise<string[]> {
            const cacheKey = 'dnd_monsters';
            const cachedMonsters = await this.cacheManager.get<string[]>(cacheKey);
            if (cachedMonsters) return cachedMonsters;

            try {
                const { data } = await firstValueFrom(
                    this.httpService.get(`${this.baseUrl}/monsters`),
                );
                await this.cacheManager.set(cacheKey, data);
                return data;
            } catch (error) {
                if (error instanceof AxiosError) {
                    throw new HttpException('External API communication failed', HttpStatus.BAD_GATEWAY)
                }
                throw error;
            }
        }

        async fetchMonsterById(monsterId: string) {
            const cacheKey = `dnd_monsters_${monsterId}`;
            const cached = await this.cacheManager.get(cacheKey);
            if (cached) return cached;

            try {
                let { data } = await firstValueFrom(
                    this.httpService.get(`${this.baseUrl}/monsters/${monsterId}`),
                );
                data = { index: data.index, name: data.name, image: data.image, url: data.url };
                await this.cacheManager.set(cacheKey, data);
                return data;
            } catch (error) {
                if (error instanceof AxiosError) {
                    if (error.response?.status === 404) {
                        throw new NotFoundException(`Monster with ID ${monsterId} not found at D&D API`);
                    }
                    throw new HttpException('External API communication failed', HttpStatus.BAD_GATEWAY)
                }
                throw error;
            }
        }

        async fetchClasses() {
            const cacheKey = 'dnd_classes';
            const cached = await this.cacheManager.get(cacheKey);
            if (cached) return cached;

            try {
                const { data } = await firstValueFrom(
                    this.httpService.get(`${this.baseUrl}/classes`),
                );
                await this.cacheManager.set(cacheKey, data);
                return data;
            } catch (error) {
                if (error instanceof AxiosError) {
                    throw new HttpException('External API communication failed', HttpStatus.BAD_GATEWAY)
                }
                throw error;
            }
        }

        async fetchRaces() {
            const cacheKey = 'dnd_races';
            const cached = await this.cacheManager.get(cacheKey);
            if (cached) return cached;

            try {
                const { data } = await firstValueFrom(
                    this.httpService.get(`${this.baseUrl}/races`),
                );
                await this.cacheManager.set(cacheKey, data);
                return data;
            } catch (error) {
                if (error instanceof AxiosError) {
                    throw new HttpException('External API communication failed', HttpStatus.BAD_GATEWAY)
                }
                throw error;
            }
        }
    }