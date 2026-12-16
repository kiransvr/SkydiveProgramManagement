
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Program } from '../../programs/entities/program.entity/program.entity.js';

@Entity('participants')
export class Participant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  fullName: string;

  @Column({ length: 255, nullable: true })
  email: string;

  @Column({ length: 50, nullable: true })
  phone: string;

  @Column({ length: 255, nullable: true })
  organisation: string;

  @Column({ length: 255, nullable: true })
  designation: string;

  @Column({ length: 100, nullable: true })
  country: string;

  @Column({ length: 50, default: 'Registered' })
  attendanceStatus: string;

  @ManyToOne(() => Program, (program) => program.participantRecords, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'programId' })
  program: Relation<Program>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
