import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { HorariosService } from './horarios.service.js';
import { CreateHorarioDto } from './dto/create-horario.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

@Controller('horarios')
@UseGuards(JwtAuthGuard, RolesGuard)
export class HorariosController {
  constructor(private readonly horariosService: HorariosService) {}

  /**
   * Solo ADMIN / SUPER_ADMIN crean horarios.
   * Reciben profesorId y materiaId en el DTO (no usan req.user.userId como profesor).
   */
  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  crear(@Body() dto: CreateHorarioDto) {
    return this.horariosService.crear(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  findAll() {
    return this.horariosService.findAll();
  }

  /**
   * El profesor autenticado obtiene sus bloques horarios ordenados.
   */
  @Get('mios')
  @Roles(UserRole.PROFESOR)
  obtenerMios(@Req() req: any) {
    return this.horariosService.obtenerPorProfesor(req.user.userId);
  }
}
