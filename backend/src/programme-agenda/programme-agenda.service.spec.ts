import { Test, TestingModule } from '@nestjs/testing';
import { ProgrammeAgendaService } from './programme-agenda.service.js';

describe('ProgrammeAgendaService', () => {
  let service: ProgrammeAgendaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProgrammeAgendaService],
    }).compile();

    service = module.get<ProgrammeAgendaService>(ProgrammeAgendaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
