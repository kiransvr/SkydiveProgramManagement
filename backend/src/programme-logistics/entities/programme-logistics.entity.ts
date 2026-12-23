import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Program } from '../../programs/entities/program.entity/program.entity.js';

@Entity('programme_logistics')
export class ProgrammeLogistics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Program, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'programId' })
  program: Relation<Program>;

  @Column({ type: 'varchar', length: 255, nullable: true })
  venueName: string;

  @Column({ type: 'text', nullable: true })
  venueAddress: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  venueContactName: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  venueContactPhone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  hotelName: string;

  @Column({ type: 'text', nullable: true })
  hotelAddress: string;

  @Column({ type: 'date', nullable: true })
  checkInDate: string;

  @Column({ type: 'date', nullable: true })
  checkOutDate: string;

  @Column({ type: 'int', nullable: true })
  roomsRequired: number;

  @Column({ type: 'text', nullable: true })
  arrivalDetails: string;

  @Column({ type: 'text', nullable: true })
  departureDetails: string;

  @Column({ type: 'text', nullable: true })
  airportTransferDetails: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  clientCoordinatorName: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  clientCoordinatorPhone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  clientCoordinatorEmail: string;

  @Column({ type: 'text', nullable: true })
  specialRequirements: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'varchar', length: 50, default: 'Pending' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
