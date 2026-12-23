import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import bcrypt from 'bcryptjs';

import { User, UserRole } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findByEmailForAuth(email: string) {
    return this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('LOWER(user.email) = LOWER(:email)', {
        email: email.trim(),
      })
      .getOne();
  }

  async findAll() {
    return this.userRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOneBy({ id });

    if (!user) {
      throw new NotFoundException('Employee not found');
    }

    return user;
  }

  async create(data: {
    fullName: string;
    email: string;
    password: string;
    designation?: string;
    role?: UserRole;
  }) {
    const fullName = data.fullName?.trim();
    const email = data.email?.trim().toLowerCase();
    const password = data.password;

    if (!fullName || !email || !password) {
      throw new BadRequestException(
        'Full name, email and password are required.',
      );
    }

    if (password.length < 12) {
      throw new BadRequestException(
        'Initial password must be at least 12 characters.',
      );
    }

    if (
      data.role &&
      !Object.values(UserRole).includes(data.role)
    ) {
      throw new BadRequestException('Invalid user role.');
    }

    const existing = await this.userRepository.findOneBy({ email });

    if (existing) {
      throw new ConflictException(
        'An employee with this email already exists',
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = this.userRepository.create({
      fullName,
      email,
      passwordHash,
      designation: data.designation?.trim() || undefined,
      role: data.role ?? UserRole.EMPLOYEE,
      isActive: true,
    });

    const savedUser = await this.userRepository.save(user);

    return {
      id: savedUser.id,
      fullName: savedUser.fullName,
      email: savedUser.email,
      designation: savedUser.designation,
      role: savedUser.role,
      isActive: savedUser.isActive,
      createdAt: savedUser.createdAt,
    };
  }

  async updateStatus(id: string, isActive: boolean) {
    if (typeof isActive !== 'boolean') {
      throw new BadRequestException(
        'isActive must be true or false.',
      );
    }

    const user = await this.findOne(id);
    user.isActive = isActive;

    const savedUser = await this.userRepository.save(user);

    return {
      id: savedUser.id,
      fullName: savedUser.fullName,
      email: savedUser.email,
      designation: savedUser.designation,
      role: savedUser.role,
      isActive: savedUser.isActive,
    };
  }
}
