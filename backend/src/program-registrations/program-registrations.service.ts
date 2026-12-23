
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProgramRegistration } from './entities/program-registration.entity.js';
import { Participant } from '../participants/entities/participant.entity.js';
import { Program } from '../programs/entities/program.entity/program.entity.js';

@Injectable()
export class ProgramRegistrationsService {
  constructor(
    @InjectRepository(ProgramRegistration)
    private readonly registrationRepository: Repository<ProgramRegistration>,

    @InjectRepository(Participant)
    private readonly participantRepository: Repository<Participant>,

    @InjectRepository(Program)
    private readonly programRepository: Repository<Program>,
  ) {}

  async create(data: Partial<ProgramRegistration>) {
    if (!data.participantId || !data.programId) {
      throw new BadRequestException(
        'Participant ID and Programme ID are required',
      );
    }

    const participant = await this.participantRepository.findOne({
      where: { id: data.participantId },
    });

    if (!participant) {
      throw new NotFoundException('Participant not found');
    }

    const program = await this.programRepository.findOne({
      where: { id: data.programId },
    });

    if (!program) {
      throw new NotFoundException('Programme not found');
    }

    const existing = await this.registrationRepository.findOne({
      where: {
        participantId: data.participantId,
        programId: data.programId,
      },
    });

    if (existing) {
      throw new ConflictException(
        'This participant is already registered for this programme',
      );
    }

    const registration = this.registrationRepository.create(data);
    return this.registrationRepository.save(registration);
  }

async findAll(programId?: string, participantId?: string) {
  const query = this.registrationRepository
    .createQueryBuilder('registration')
    .leftJoinAndSelect('registration.participant', 'participant')
    .leftJoinAndSelect('registration.program', 'program')
    .orderBy('registration.createdAt', 'DESC');

  if (programId) {
    query.andWhere('registration.programId = :programId', { programId });
  }

  if (participantId) {
    query.andWhere('registration.participantId = :participantId', {
      participantId,
    });
  }

  return query.getMany();
}

  async findOne(id: string) {
    const registration = await this.registrationRepository.findOne({
      where: { id },
      relations: {
        participant: true,
        program: true,
      },
    });

    if (!registration) {
      throw new NotFoundException('Programme registration not found');
    }

    return registration;
  }

  async update(id: string, data: Partial<ProgramRegistration>) {
    const registration = await this.findOne(id);

    if (data.participantId || data.programId) {
      throw new BadRequestException(
        'Participant and programme cannot be changed on an existing registration',
      );
    }

    Object.assign(registration, data);
    return this.registrationRepository.save(registration);
  }

  async remove(id: string) {
    const registration = await this.findOne(id);

    await this.registrationRepository.remove(registration);

    return { message: 'Programme registration deleted successfully' };
  }
}
