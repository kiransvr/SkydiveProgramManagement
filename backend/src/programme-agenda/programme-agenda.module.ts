import { Module } from '@nestjs/common';
import { ProgrammeAgendaController } from './programme-agenda.controller.js';
import { ProgrammeAgendaService } from './programme-agenda.service.js';

@Module({
  controllers: [ProgrammeAgendaController],
  providers: [ProgrammeAgendaService]
})
export class ProgrammeAgendaModule {}
