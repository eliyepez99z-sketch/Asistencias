import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Corte } from './entities/corte.entity.js';
import { CreateCorteDto } from './dto/create-corte.dto.js';
import { UpdateCorteDto } from './dto/update-corte.dto.js';

@Injectable()
export class CortesService {
  constructor(
    @InjectRepository(Corte)
    private readonly corteRepo: Repository<Corte>,
  ) {}

  async create(dto: CreateCorteDto): Promise<Corte> {
    this.validateFechas(dto.fechaInicio, dto.fechaFin);

    if (dto.activo) {
      await this.desactivarTodos();
    }

    const corte = this.corteRepo.create({
      nombre: dto.nombre,
      duracionMeses: dto.duracionMeses,
      fechaInicio: dto.fechaInicio,
      fechaFin: dto.fechaFin,
      diasClaseSemana: dto.diasClaseSemana ?? 5,
      porcentajeMaxInasistencia: dto.porcentajeMaxInasistencia ?? 25,
      activo: dto.activo ?? false,
    });

    return this.corteRepo.save(corte);
  }

  async findAll(): Promise<Corte[]> {
    return this.corteRepo.find({ order: { fechaInicio: 'DESC' } });
  }

  async findOne(id: string): Promise<Corte> {
    const corte = await this.corteRepo.findOne({ where: { id } });
    if (!corte) throw new NotFoundException('Corte no encontrado');
    return corte;
  }

  async findActivo(): Promise<Corte | null> {
    return this.corteRepo.findOne({ where: { activo: true } });
  }

  async update(id: string, dto: UpdateCorteDto): Promise<Corte> {
    const corte = await this.findOne(id);

    if (dto.fechaInicio || dto.fechaFin) {
      this.validateFechas(
        dto.fechaInicio ?? corte.fechaInicio,
        dto.fechaFin ?? corte.fechaFin,
      );
    }

    if (dto.activo === true) {
      await this.desactivarTodos();
    }

    Object.assign(corte, dto);
    return this.corteRepo.save(corte);
  }

  async activar(id: string): Promise<Corte> {
    await this.desactivarTodos();
    const corte = await this.findOne(id);
    corte.activo = true;
    return this.corteRepo.save(corte);
  }

  async remove(id: string): Promise<{ message: string }> {
    const corte = await this.findOne(id);
    if (corte.activo) {
      throw new BadRequestException('No se puede eliminar el corte activo. Activa otro primero.');
    }
    await this.corteRepo.delete(id);
    return { message: 'Corte eliminado correctamente' };
  }

  private async desactivarTodos(): Promise<void> {
    await this.corteRepo.update({ activo: true }, { activo: false });
  }

  private validateFechas(inicio: string, fin: string): void {
    if (new Date(fin) <= new Date(inicio)) {
      throw new BadRequestException('fechaFin debe ser posterior a fechaInicio');
    }
  }

  /**
   * Total de clases del corte:
   * round( (fechaFin - fechaInicio) / 7 * diasSemana )
   */
  calcularTotalClases(corte: Corte, diasSemanaMateria?: number): number {
    const inicio = new Date(corte.fechaInicio);
    const fin = new Date(corte.fechaFin);
    const dias = (fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24);
    const semanas = dias / 7;
    const diasSemana = diasSemanaMateria ?? corte.diasClaseSemana;
    return Math.round(semanas * diasSemana);
  }
}
