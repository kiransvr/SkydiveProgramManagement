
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

import { ParticipantsService } from './participants.service.js';
import { Participant } from './entities/participant.entity.js';

@Controller('participants')
export class ParticipantsController {
  constructor(
    private readonly participantsService: ParticipantsService,
  ) {}

  @Post()
  create(@Body() data: Partial<Participant>) {
    return this.participantsService.create(data);
  }

  @Get()
  findAll(@Query('search') search?: string) {
    return this.participantsService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.participantsService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() data: Partial<Participant>,
  ) {
    return this.participantsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.participantsService.remove(id);
  }
}
