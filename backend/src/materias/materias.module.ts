import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MateriasService } from './materias.service.js';
import { MateriasController } from './materias.controller.js';
import { Materia } from './entities/materia.entity.js';
import { Inscripcion } from './entities/inscripcion.entity.js';
import { User } from '../users/entities/user.entity.js';
import { AsistenciaSesion } from '../asistencias/entities/asistencia-sesion.entity.js';
import { AsistenciaDetalle } from '../asistencias/entities/asistencia-detalle.entity.js';
import { CortesModule } from '../cortes/cortes.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Materia,
      Inscripcion,
      User,
      AsistenciaSesion,
      AsistenciaDetalle,
    ]),
    CortesModule,
  ],
  controllers: [MateriasController],
  providers: [MateriasService],
  exports: [MateriasService],
})
export class MateriasModule {}
