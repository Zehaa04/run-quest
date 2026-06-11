import { Injectable } from '@nestjs/common';
import { DndService } from '../integrations/dnd/dnd.service';

@Injectable()
export class ClassesService {
  constructor(private readonly dndApi: DndService) { }

  async getClasses() {
    const data = await this.dndApi.fetchClasses();
    return data;
  }
}
