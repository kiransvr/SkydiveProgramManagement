
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Participant } from '../../participants/entities/participant.entity.js';
import { Program } from '../../programs/entities/program.entity/program.entity.js';

@Entity('program_registrations')
@Index(
  'UQ_registration_participant_program',
  ['participantId', 'programId'],
  { unique: true },
)
export class ProgramRegistration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  participantId: string;

  @Column('uuid')
  programId: string;

  @ManyToOne(() => Participant, (participant) => participant.registrations, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'participantId' })
  participant: Relation<Participant>;

  @ManyToOne(() => Program, (program) => program.registrations, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'programId' })
  program: Relation<Program>;

  @Column({ type: 'date', nullable: true })
  registrationDate: string;

  @Column({ length: 50, default: 'Registered' })
  registrationStatus: string;

  @Column({ length: 50, default: 'Not Started' })
  visaStatus: string;

  @Column({ type: 'date', nullable: true })
  visaApplicationDate: string;

  @Column({ type: 'date', nullable: true })
  visaApprovalDate: string;

  @Column({ length: 255, nullable: true })
  visaDocumentName: string;

  @Column({ type: 'text', nullable: true })
  visaDocumentKey: string;

  @Column({ type: 'date', nullable: true })
  arrivalDate: string;

  @Column({ length: 100, nullable: true })
  arrivalFlight: string;

  @Column({ type: 'date', nullable: true })
  departureDate: string;

  @Column({ length: 100, nullable: true })
  departureFlight: string;

  @Column({ length: 255, nullable: true })
  hotel: string;

  @Column({ type: 'date', nullable: true })
  checkIn: string;

  @Column({ type: 'date', nullable: true })
  checkOut: string;

  @Column({ length: 100, nullable: true })
  roomNumber: string;

  @Column({ type: 'text', nullable: true })
  dietaryRequirements: string;

  @Column({ type: 'text', nullable: true })
  accessibilityRequirements: string;

  @Column({ length: 50, default: 'Not Marked' })
  attendanceStatus: string;

  @Column({ type: 'text', nullable: true })
  specialRemarks: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
