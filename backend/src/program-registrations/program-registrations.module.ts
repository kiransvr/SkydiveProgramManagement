
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProgramRegistration } from './entities/program-registration.entity.js';
import { Participant } from '../participants/entities/participant.entity.js';
import { Program } from '../programs/entities/program.entity/program.entity.js';
import { ProgramRegistrationsController } from './program-registrations.controller.js';
import { ProgramRegistrationsService } from './program-registrations.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProgramRegistration,
      Participant,
      Program,
    ]),
  ],
  controllers: [ProgramRegistrationsController],
  providers: [ProgramRegistrationsService],
  exports: [ProgramRegistrationsService],
})
export class ProgramRegistrationsModule {}
