import { Test, TestingModule } from '@nestjs/testing';
import { ProgrammeAgendaController } from './programme-agenda.controller.js';

describe('ProgrammeAgendaController', () => {
  let controller: ProgrammeAgendaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProgrammeAgendaController],
    }).compile();

    controller = module.get<ProgrammeAgendaController>(ProgrammeAgendaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
