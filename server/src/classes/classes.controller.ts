import { Controller, Get } from '@nestjs/common';
import { ClassesService } from './classes.service';

@Controller('classes')
export class ClassesController {
    constructor(private readonly classesSercice: ClassesService) { }
    
    @Get() // GET /classes
    async getClasses() {
        return await this.classesSercice.getClasses();
    }
}
