import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Horario } from './entities/horario.entity.js';
import { CreateHorarioDto } from './dto/create-horario.dto.js';
import { User, UserRole } from '../users/entities/user.entity.js';
import { Materia } from '../materias/entities/materia.entity.js';

@Injectable()
export class HorariosService {
  constructor(
    @InjectRepository(Horario)
    private readonly horarioRepo: Repository<Horario>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
  ) {}

  async crear(dto: CreateHorarioDto) {
    const profesor = await this.userRepo.findOne({ where: { id: dto.profesorId } });
    if (!profesor || profesor.rol !== UserRole.PROFESOR) {
      throw new BadRequestException('profesorId no corresponde a un profesor válido');
    }

    const materia = await this.materiaRepo.findOne({ where: { id: dto.materiaId } });
    if (!materia) {
      throw new NotFoundException('Materia no encontrada');
    }

    if (dto.horaInicio >= dto.horaFin) {
      throw new BadRequestException('horaInicio debe ser anterior a horaFin');
    }

    // Validar cruces de horario para el mismo profesor
    const cruceProfesor = await this.horarioRepo
      .createQueryBuilder('h')
      .where('h.profesorId = :profesorId', { profesorId: dto.profesorId })
      .andWhere('h.dia = :dia', { dia: dto.dia })
      .andWhere('h.horaInicio < :horaFin AND h.horaFin > :horaInicio', {
        horaInicio: dto.horaInicio,
        horaFin: dto.horaFin,
      })
      .getOne();

    if (cruceProfesor) {
      throw new ConflictException(
        `El profesor ya tiene un bloque horario el ${dto.dia} de ${cruceProfesor.horaInicio} a ${cruceProfesor.horaFin}`,
      );
    }

    // Validar cruces de aula (si se especifica)
    if (dto.aula) {
      const cruceAula = await this.horarioRepo
        .createQueryBuilder('h')
        .where('h.aula = :aula', { aula: dto.aula })
        .andWhere('h.dia = :dia', { dia: dto.dia })
        .andWhere('h.horaInicio < :horaFin AND h.horaFin > :horaInicio', {
          horaInicio: dto.horaInicio,
          horaFin: dto.horaFin,
        })
        .getOne();

      if (cruceAula) {
        throw new ConflictException(
          `El aula ${dto.aula} ya está ocupada el ${dto.dia} de ${cruceAula.horaInicio} a ${cruceAula.horaFin}`,
        );
      }
    }

    const nuevo = this.horarioRepo.create({
      materiaId: dto.materiaId,
      profesorId: dto.profesorId,
      dia: dto.dia,
      horaInicio: dto.horaInicio,
      horaFin: dto.horaFin,
      aula: dto.aula,
    });
    return this.horarioRepo.save(nuevo);
  }

  async obtenerPorProfesor(profesorId: string) {
    return this.horarioRepo.find({
      where: { profesorId },
      relations: { materia: true },
      order: { dia: 'ASC', horaInicio: 'ASC' },
    });
  }

  async findAll() {
    return this.horarioRepo.find({
      relations: { materia: true, profesor: true },
      order: { dia: 'ASC', horaInicio: 'ASC' },
    });
  }
}
