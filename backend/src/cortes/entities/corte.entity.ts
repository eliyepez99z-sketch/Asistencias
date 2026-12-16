import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('cortes')
export class Corte {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  /** Duración en meses: 2, 3 o 4 */
  @Column({ name: 'duracion_meses', type: 'int' })
  duracionMeses: number;

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio: string;

  @Column({ name: 'fecha_fin', type: 'date' })
  fechaFin: string;

  /** Días de clase por semana (por defecto 5) */
  @Column({ name: 'dias_clase_semana', type: 'int', default: 5 })
  diasClaseSemana: number;

  /** Porcentaje máximo de inasistencia permitido (por defecto 25) */
  @Column({
    name: 'porcentaje_max_inasistencia',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 25,
  })
  porcentajeMaxInasistencia: number;

  @Column({ default: false })
  activo: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
