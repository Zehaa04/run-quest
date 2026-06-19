import { Controller, Get } from '@nestjs/common';
import { toResource } from 'src/common/hypermedia';
import { ClassesService } from './classes.service';

@Controller('classes')
export class ClassesController {
    constructor(private readonly classesService: ClassesService) { }
    
    @Get() // GET /classes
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
