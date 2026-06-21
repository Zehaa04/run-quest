import { Controller, Get, Header, UseInterceptors } from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { toResource } from 'src/common/hypermedia';
import { ClassesService } from './classes.service';

@Controller('classes')
@UseInterceptors(CacheInterceptor)
export class ClassesController {
    constructor(private readonly classesService: ClassesService) { }

    @Get() // GET /classes
    @CacheTTL(86400 * 1000)
    @Header('Cache-Control', 'no-cache')
    async getClasses() {
        const classes = await this.classesService.getClasses();

        return toResource(
            {
                ...classes,
                results: (classes.results || []).map((item: any) => toResource(item, {
                    collection: '/classes',
                    dndApi: item.url,
                })),
            },
            {
                self: '/classes',
            },
        );
    }
}