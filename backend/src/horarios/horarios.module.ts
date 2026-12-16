import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Horario } from './entities/horario.entity.js';
import { HorariosService } from './horarios.service.js';
import { HorariosController } from './horarios.controller.js';
import { User } from '../users/entities/user.entity.js';
import { Materia } from '../materias/entities/materia.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Horario, User, Materia])],
  controllers: [HorariosController],
  providers: [HorariosService],
  exports: [HorariosService],
})
export class HorariosModule {}
