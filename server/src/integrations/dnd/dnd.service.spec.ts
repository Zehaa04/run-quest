import { Test, TestingModule } from '@nestjs/testing';
import { DndService } from './dnd.service';

describe('DndService', () => {
  let service: DndService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DndService],
    }).compile();

    service = module.get<DndService>(DndService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
