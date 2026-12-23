
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
   OneToMany,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ProgramRegistration } from '../../program-registrations/entities/program-registration.entity.js';
@Entity('participants')
export class Participant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, nullable: true })
  title: string;

  @Column({ length: 255 })
  fullName: string;

  @Column({ length: 30, nullable: true })
  gender: string;

  @Column({ type: 'date', nullable: true })
  dateOfBirth: string;

  @Column({ length: 100, nullable: true })
  nationality: string;

  @Column({ length: 255, nullable: true })
  email: string;

  @Column({ length: 50, nullable: true })
  phone: string;

  @Column({ length: 50, nullable: true })
  alternatePhone: string;

  @Column({ length: 255, nullable: true })
  organisation: string;

  @Column({ length: 255, nullable: true })
  department: string;

  @Column({ length: 255, nullable: true })
  designation: string;

  @Column({ type: 'text', nullable: true })
  organisationAddress: string;

  @Column({ length: 255, nullable: true })
  emergencyContactName: string;

  @Column({ length: 50, nullable: true })
  emergencyContactPhone: string;

  @Column({ length: 100, nullable: true })
  passportNumber: string;

  @Column({ length: 100, nullable: true })
  passportIssuingCountry: string;

  @Column({ type: 'date', nullable: true })
  passportIssueDate: string;

  @Column({ type: 'date', nullable: true })
  passportExpiryDate: string;

  @Column({ length: 255, nullable: true })
  passportDocumentName: string;

  @Column({ type: 'text', nullable: true })
  passportDocumentKey: string;

  @OneToMany(
    () => ProgramRegistration,
    (registration) => registration.participant,
  )
  registrations: Relation<ProgramRegistration[]>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
