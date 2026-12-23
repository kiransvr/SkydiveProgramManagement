import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';

import { ProgrammeLogisticsService } from './programme-logistics.service.js';

@Controller('programme-logistics')
export class ProgrammeLogisticsController {
  constructor(
    private readonly logisticsService: ProgrammeLogisticsService,
  ) {}

  @Get(':programId')
  findByProgram(
    @Param('programId', ParseUUIDPipe) programId: string,
  ) {
    return this.logisticsService.findByProgram(programId);
  }

  @Put(':programId')
  save(
    @Param('programId', ParseUUIDPipe) programId: string,
    @Body() data: Record<string, unknown>,
  ) {
    return this.logisticsService.save(programId, data);
  }
}
