import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProgrammeLogistics } from './entities/programme-logistics.entity.js';
import { ProgrammeLogisticsService } from './programme-logistics.service.js';
import { ProgrammeLogisticsController } from './programme-logistics.controller.js';
import { Program } from '../programs/entities/program.entity/program.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProgrammeLogistics,
      Program,
    ]),
  ],
  controllers: [ProgrammeLogisticsController],
  providers: [ProgrammeLogisticsService],
  exports: [ProgrammeLogisticsService],
})
export class ProgrammeLogisticsModule {}
