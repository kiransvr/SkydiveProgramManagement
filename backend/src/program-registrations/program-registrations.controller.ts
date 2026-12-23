
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';

import { ProgramRegistrationsService } from './program-registrations.service.js';
import { ProgramRegistration } from './entities/program-registration.entity.js';

@Controller('program-registrations')
export class ProgramRegistrationsController {
  constructor(
    private readonly registrationsService: ProgramRegistrationsService,
  ) {}

  @Post()
  create(@Body() data: Partial<ProgramRegistration>) {
    return this.registrationsService.create(data);
  }

@Get()
findAll(
  @Query('programId') programId?: string,
  @Query('participantId') participantId?: string,
) {
  return this.registrationsService.findAll(programId, participantId);
}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.registrationsService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() data: Partial<ProgramRegistration>,
  ) {
    return this.registrationsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.registrationsService.remove(id);
  }
}
