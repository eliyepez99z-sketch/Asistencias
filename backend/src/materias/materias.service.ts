import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Materia } from './entities/materia.entity.js';
import { Inscripcion } from './entities/inscripcion.entity.js';
import { User, UserRole } from '../users/entities/user.entity.js';
import { AsistenciaSesion } from '../asistencias/entities/asistencia-sesion.entity.js';
import { AsistenciaDetalle, EstadoAsistencia } from '../asistencias/entities/asistencia-detalle.entity.js';
import { CreateMateriaDto } from './dto/create-materia.dto.js';
import { InscribirEstudianteDto } from './dto/inscribir-estudiante.dto.js';
import { CortesService } from '../cortes/cortes.service.js';
import { Corte } from '../cortes/entities/corte.entity.js';

export type EstadoRiesgo = 'REGULAR' | 'EN_PELIGRO' | 'REPROBADO_POR_INASISTENCIA';

export interface ResumenAsistenciaMateria {
  materiaId: string;
  nombre: string;
  grupo: string | null;
  profesor: string | null;
  totalClasesCorte: number;
  asistencias: number;
  inasistencias: number;
  porcentajeInasistencia: number;
  limitePermitido: number;
  estado: EstadoRiesgo;
  corte: { id: string; nombre: string; fechaInicio: string; fechaFin: string } | null;
}

@Injectable()
export class MateriasService {
  constructor(
    @InjectRepository(Materia)
    private readonly materiaRepo: Repository<Materia>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(AsistenciaSesion)
    private readonly sesionRepo: Repository<AsistenciaSesion>,
    @InjectRepository(AsistenciaDetalle)
    private readonly detalleRepo: Repository<AsistenciaDetalle>,
    private readonly cortesService: CortesService,
  ) {}

  async create(dto: CreateMateriaDto, userId: string, rol: string): Promise<Materia> {
    let profesorId = userId;

    if (rol === UserRole.ADMIN || rol === UserRole.SUPER_ADMIN) {
      if (!dto.profesorId) {
        throw new BadRequestException('Debes indicar el profesorId');
      }
      const profesor = await this.userRepo.findOne({ where: { id: dto.profesorId } });
      if (!profesor || profesor.rol !== UserRole.PROFESOR) {
        throw new BadRequestException('El profesorId no corresponde a un profesor');
      }
      profesorId = profesor.id;
    }

    let corteId = dto.corteId ?? null;
    if (!corteId) {
      const activo = await this.cortesService.findActivo();
      corteId = activo?.id ?? null;
    }

    const materia = this.materiaRepo.create({
      nombre: dto.nombre,
      grupo: dto.grupo,
      profesorId,
      corteId,
      diasSemana: dto.diasSemana ?? 5,
    });
    return this.materiaRepo.save(materia);
  }

  async findAll(): Promise<Materia[]> {
    return this.materiaRepo.find({ order: { nombre: 'ASC' } });
  }

  async findMisMaterias(userId: string, rol: string): Promise<Materia[]> {
    if (rol === UserRole.ESTUDIANTE) {
      const inscripciones = await this.inscripcionRepo.find({
        where: { estudianteId: userId },
        relations: { materia: { profesor: true, corte: true } },
      });
      return inscripciones
        .map((i) => i.materia)
        .sort((a, b) => a.nombre.localeCompare(b.nombre));
    }

    return this.materiaRepo.find({
      where: { profesorId: userId },
      order: { nombre: 'ASC' },
    });
  }

  async findEstudiantes(materiaId: string, userId: string, rol: string) {
    const materia = await this.materiaRepo.findOne({ where: { id: materiaId } });
    if (!materia) throw new NotFoundException('Materia no encontrada');

    if (rol === UserRole.PROFESOR && materia.profesorId !== userId) {
      throw new ForbiddenException('No tienes acceso a esta materia');
    }

    const insc = await this.inscripcionRepo.find({
      where: { materiaId },
      relations: { estudiante: true },
    });
    return insc.map((i) => ({
      id: i.estudiante.id,
      nombre: i.estudiante.nombre,
      email: i.estudiante.email,
    }));
  }

  /**
   * Inscripción:
   * - Si el rol es ESTUDIANTE: usa siempre req.user.userId (ignora estudianteId externo).
   * - Si es ADMIN/SUPER_ADMIN/PROFESOR: puede inscribir por estudianteId o email.
   */
  async inscribir(
    materiaId: string,
    dto: InscribirEstudianteDto,
    userId: string,
    rol: string,
  ) {
    const materia = await this.materiaRepo.findOne({ where: { id: materiaId } });
    if (!materia) throw new NotFoundException('Materia no encontrada');

    let estudiante: User | null = null;

    if (rol === UserRole.ESTUDIANTE) {
      estudiante = await this.userRepo.findOne({ where: { id: userId } });
    } else if (dto.estudianteId) {
      estudiante = await this.userRepo.findOne({ where: { id: dto.estudianteId } });
    } else if (dto.email) {
      estudiante = await this.userRepo.findOne({ where: { email: dto.email } });
    } else {
      throw new BadRequestException('Debes enviar estudianteId o email');
    }

    if (!estudiante) throw new NotFoundException('Estudiante no encontrado');
    if (estudiante.rol !== UserRole.ESTUDIANTE) {
      throw new BadRequestException('El usuario no es un estudiante');
    }

    const existe = await this.inscripcionRepo.findOne({
      where: { materiaId, estudianteId: estudiante.id },
    });
    if (existe) throw new ConflictException('El estudiante ya está inscrito');

    const inscripcion = this.inscripcionRepo.create({
      materiaId,
      estudianteId: estudiante.id,
    });
    await this.inscripcionRepo.save(inscripcion);

    return {
      message: 'Estudiante inscrito correctamente',
      estudiante: {
        id: estudiante.id,
        nombre: estudiante.nombre,
        email: estudiante.email,
      },
    };
  }

  /**
   * Desinscripción del estudiante autenticado.
   * Solo permitida si aún no tiene asistencias registradas en la materia.
   */
  async desinscribir(materiaId: string, estudianteId: string) {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { materiaId, estudianteId },
    });
    if (!inscripcion) {
      throw new NotFoundException('No estás inscrito en esta materia');
    }

    const tieneAsistencias = await this.detalleRepo
      .createQueryBuilder('d')
      .innerJoin('d.sesion', 's')
      .where('s.materiaId = :materiaId', { materiaId })
      .andWhere('d.estudianteId = :estudianteId', { estudianteId })
      .getCount();

    if (tieneAsistencias > 0) {
      throw new BadRequestException(
        'No puedes desinscribirte porque ya tienes asistencias registradas en esta materia',
      );
    }

    await this.inscripcionRepo.delete(inscripcion.id);
    return { message: 'Te has desinscrito de la materia correctamente' };
  }

  async remove(id: string) {
    const materia = await this.materiaRepo.findOne({ where: { id } });
    if (!materia) throw new NotFoundException('Materia no encontrada');

    await this.materiaRepo.manager.transaction(async (manager) => {
      await manager.delete(AsistenciaSesion, { materiaId: id });
      await manager.delete(Inscripcion, { materiaId: id });
      await manager.delete(Materia, { id });
    });

    return { message: 'Materia eliminada correctamente' };
  }

  /**
   * Materias del corte activo donde el estudiante aún no está inscrito.
   * Incluye profesor, grupo y horario (si existe).
   */
  async findDisponibles(estudianteId: string): Promise<any[]> {
    const corteActivo = await this.cortesService.findActivo();

    const qb = this.materiaRepo
      .createQueryBuilder('m')
      .leftJoinAndSelect('m.profesor', 'p')
      .leftJoinAndSelect('m.corte', 'c')
      .where((subQb) => {
        const sub = subQb
          .subQuery()
          .select('i.materiaId')
          .from(Inscripcion, 'i')
          .where('i.estudianteId = :estudianteId')
          .getQuery();
        return 'm.id NOT IN ' + sub;
      })
      .setParameter('estudianteId', estudianteId);

    if (corteActivo) {
      qb.andWhere('(m.corte_id = :corteId OR m.corte_id IS NULL)', {
        corteId: corteActivo.id,
      });
    }

    const materias = await qb.orderBy('m.nombre', 'ASC').getMany();

    // Adjuntar horarios si el módulo de horarios está disponible vía query
    const result = [];
    for (const m of materias) {
      result.push({
        id: m.id,
        nombre: m.nombre,
        grupo: m.grupo,
        diasSemana: m.diasSemana,
        profesor: m.profesor
          ? { id: m.profesor.id, nombre: m.profesor.nombre }
          : null,
        corte: m.corte
          ? {
              id: m.corte.id,
              nombre: m.corte.nombre,
              fechaInicio: m.corte.fechaInicio,
              fechaFin: m.corte.fechaFin,
            }
          : null,
      });
    }
    return result;
  }

  async findAllConEstudiantes() {
    const materias = await this.materiaRepo.find({ order: { nombre: 'ASC' } });
    const insc = await this.inscripcionRepo.find({ relations: { estudiante: true } });
    return materias.map((m) => ({
      id: m.id,
      nombre: m.nombre,
      grupo: m.grupo,
      profesor: m.profesor?.nombre ?? null,
      estudiantes: insc
        .filter((i) => i.materiaId === m.id)
        .map((i) => ({
          id: i.estudiante.id,
          nombre: i.estudiante.nombre,
          email: i.estudiante.email,
        })),
    }));
  }

  /**
   * Cálculo de riesgo de reprobación por inasistencia para un estudiante.
   *
   * Total Clases = round( (fechaFin - fechaInicio) / 7 * diasSemanaMateria )
   * % Inasistencia = (AUSENTES / Total Clases) * 100
   * REGULAR | EN_PELIGRO (≥75% del límite) | REPROBADO_POR_INASISTENCIA (≥ límite)
   */
  async resumenAsistenciaEstudiante(estudianteId: string): Promise<{
    corteActivo: Corte | null;
    materias: ResumenAsistenciaMateria[];
  }> {
    const corteActivo = await this.cortesService.findActivo();
    const inscripciones = await this.inscripcionRepo.find({
      where: { estudianteId },
      relations: { materia: { profesor: true, corte: true } },
    });

    const materias: ResumenAsistenciaMateria[] = [];

    for (const insc of inscripciones) {
      const materia = insc.materia;
      const corte = materia.corte ?? corteActivo;
      const limite = Number(corte?.porcentajeMaxInasistencia ?? 25);
      const totalClases = corte
        ? this.cortesService.calcularTotalClases(corte, materia.diasSemana)
        : 0;

      const detalles = await this.detalleRepo
        .createQueryBuilder('d')
        .innerJoin('d.sesion', 's')
        .where('s.materiaId = :materiaId', { materiaId: materia.id })
        .andWhere('d.estudianteId = :estudianteId', { estudianteId })
        .getMany();

      const inasistencias = detalles.filter(
        (d) => d.estado === EstadoAsistencia.AUSENTE,
      ).length;
      const asistencias = detalles.filter(
        (d) =>
          d.estado === EstadoAsistencia.PRESENTE ||
          d.estado === EstadoAsistencia.TARDANZA,
      ).length;

      const porcentajeInasistencia =
        totalClases > 0 ? (inasistencias / totalClases) * 100 : 0;

      let estado: EstadoRiesgo = 'REGULAR';
      if (porcentajeInasistencia >= limite) {
        estado = 'REPROBADO_POR_INASISTENCIA';
      } else if (porcentajeInasistencia >= limite * 0.75) {
        estado = 'EN_PELIGRO';
      }

      materias.push({
        materiaId: materia.id,
        nombre: materia.nombre,
        grupo: materia.grupo,
        profesor: materia.profesor?.nombre ?? null,
        totalClasesCorte: totalClases,
        asistencias,
        inasistencias,
        porcentajeInasistencia: Math.round(porcentajeInasistencia * 100) / 100,
        limitePermitido: limite,
        estado,
        corte: corte
          ? {
              id: corte.id,
              nombre: corte.nombre,
              fechaInicio: corte.fechaInicio,
              fechaFin: corte.fechaFin,
            }
          : null,
      });
    }

    return { corteActivo, materias };
  }
}
