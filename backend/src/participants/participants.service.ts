
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Participant } from './entities/participant.entity.js';

function removeEmptyDateFields(
  data: Partial<Participant>,
): Partial<Participant> {
  const cleaned: Record<string, unknown> = { ...data };

  const dateFields = [
    'dateOfBirth',
    'passportIssueDate',
    'passportExpiryDate',
  ];

  for (const field of dateFields) {
    if (cleaned[field] === '') {
      delete cleaned[field];
    }
  }

  return cleaned as Partial<Participant>;
}

@Injectable()
export class ParticipantsService {
  constructor(
    @InjectRepository(Participant)
    private readonly participantRepository: Repository<Participant>,
  ) {}

  async create(data: Partial<Participant>) {
    if (!data.fullName?.trim()) {
      throw new BadRequestException('Participant full name is required');
    }

    if (data.email) {
      const existing = await this.participantRepository.findOne({
        where: { email: ILike(data.email.trim()) },
      });

      if (existing) {
        throw new ConflictException(
          'A participant with this email already exists',
        );
      }
    }



const participant = this.participantRepository.create(
  removeEmptyDateFields(data),
);

    return this.participantRepository.save(participant);
  }

  async findAll(search?: string) {
    if (!search?.trim()) {
      return this.participantRepository.find({
        order: { createdAt: 'DESC' },
      });
    }

    const term = `%${search.trim()}%`;

    return this.participantRepository
      .createQueryBuilder('participant')
      .where('participant.fullName ILIKE :term', { term })
      .orWhere('participant.email ILIKE :term', { term })
      .orWhere('participant.phone ILIKE :term', { term })
      .orWhere('participant.organisation ILIKE :term', { term })
      .orderBy('participant.createdAt', 'DESC')
      .getMany();
  }

  async findOne(id: string) {
    const participant = await this.participantRepository.findOne({
      where: { id },
      relations: { registrations: { program: true } },
    });

    if (!participant) {
      throw new NotFoundException('Participant not found');
    }

    return participant;
  }

  async update(id: string, data: Partial<Participant>) {
    const participant = await this.findOne(id);

    if (data.fullName !== undefined && !data.fullName.trim()) {
      throw new BadRequestException('Participant full name cannot be empty');
    }

    if (data.email) {
      const existing = await this.participantRepository.findOne({
        where: { email: ILike(data.email.trim()) },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException(
          'Another participant already uses this email',
        );
      }
    }
Object.assign(participant, removeEmptyDateFields(data));
    return this.participantRepository.save(participant);
  }

  async remove(id: string) {
    const participant = await this.findOne(id);

    if (participant.registrations?.length) {
      throw new ConflictException(
        'Cannot delete a participant with programme registrations',
      );
    }

    await this.participantRepository.remove(participant);

    return { message: 'Participant deleted successfully' };
  }
}
