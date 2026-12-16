
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Program } from './entities/program.entity/program.entity.js';

@Injectable()
export class ProgramsService {
  constructor(
    @InjectRepository(Program)
    private readonly programRepository: Repository<Program>,
  ) {}

  // Create a new program
  async create(data: Partial<Program>): Promise<Program> {
    const program = this.programRepository.create(data);
    return this.programRepository.save(program);
  }

  // Get all programs
  async findAll(): Promise<Program[]> {
    return this.programRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  // Get one program
  async findOne(id: string): Promise<Program> {
    const program = await this.programRepository.findOne({
      where: { id },
    });

    if (!program) {
      throw new NotFoundException('Program not found');
    }

    return program;
  }

  // Update a program
  async update(id: string, data: Partial<Program>): Promise<Program> {
    const program = await this.findOne(id);
    Object.assign(program, data);
    return this.programRepository.save(program);
  }

  // Delete a program
  async remove(id: string): Promise<{ message: string }> {
    const program = await this.findOne(id);
    await this.programRepository.remove(program);

    return { message: 'Program deleted successfully' };
  }
}
