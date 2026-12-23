import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProgrammeLogistics } from './entities/programme-logistics.entity.js';
import { Program } from '../programs/entities/program.entity/program.entity.js';

@Injectable()
export class ProgrammeLogisticsService {
  constructor(
    @InjectRepository(ProgrammeLogistics)
    private readonly logisticsRepository: Repository<ProgrammeLogistics>,

    @InjectRepository(Program)
    private readonly programRepository: Repository<Program>,
  ) {}

  async findByProgram(programId: string) {
    const program = await this.programRepository.findOneBy({
      id: programId,
    });

    if (!program) {
      throw new NotFoundException('Programme not found');
    }

    return this.logisticsRepository.findOne({
      where: { program: { id: programId } },
      relations: { program: true },
    });
  }

  async save(programId: string, data: Record<string, unknown>) {
    const program = await this.programRepository.findOneBy({
      id: programId,
    });

    if (!program) {
      throw new NotFoundException('Programme not found');
    }

    const allowedFields = [
      'venueName',
      'venueAddress',
      'venueContactName',
      'venueContactPhone',
      'hotelName',
      'hotelAddress',
      'checkInDate',
      'checkOutDate',
      'roomsRequired',
      'arrivalDetails',
      'departureDetails',
      'airportTransferDetails',
      'clientCoordinatorName',
      'clientCoordinatorPhone',
      'clientCoordinatorEmail',
      'specialRequirements',
      'notes',
      'status',
    ] as const;

    const existing = await this.logisticsRepository.findOne({
      where: { program: { id: programId } },
    });

    const logistics = existing ?? this.logisticsRepository.create();
    logistics.program = program;

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        Object.assign(logistics, { [field]: data[field] });
      }
    }

    if (
      logistics.status &&
      !['Pending', 'In Progress', 'Confirmed', 'Completed'].includes(logistics.status)
    ) {
      throw new BadRequestException('Invalid logistics status');
    }

    return this.logisticsRepository.save(logistics);
  }
}
