import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Corte } from '../../cortes/entities/corte.entity.js';

@Entity('materias')
export class Materia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column({ nullable: true })
  grupo: string;

  @Column()
  profesorId: string;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'profesorId' })
  profesor: User;

  /** Corte académico al que pertenece la materia */
  @Column({ name: 'corte_id', nullable: true })
  corteId: string | null;

  @ManyToOne(() => Corte, { nullable: true, eager: true })
  @JoinColumn({ name: 'corte_id' })
  corte: Corte | null;

  /** Días de clase por semana de esta materia (para cálculo de total clases) */
  @Column({ name: 'dias_semana', type: 'int', default: 5 })
  diasSemana: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
