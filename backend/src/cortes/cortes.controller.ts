import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CortesService } from './cortes.service.js';
import { CreateCorteDto } from './dto/create-corte.dto.js';
import { UpdateCorteDto } from './dto/update-corte.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

@Controller('cortes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CortesController {
  constructor(private readonly cortesService: CortesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  create(@Body() dto: CreateCorteDto) {
    return this.cortesService.create(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.PROFESOR, UserRole.ESTUDIANTE)
  findAll() {
    return this.cortesService.findAll();
  }

  @Get('activo')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.PROFESOR, UserRole.ESTUDIANTE)
  findActivo() {
    return this.cortesService.findActivo();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.PROFESOR, UserRole.ESTUDIANTE)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.cortesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCorteDto,
  ) {
    return this.cortesService.update(id, dto);
  }

  @Post(':id/activar')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  activar(@Param('id', ParseUUIDPipe) id: string) {
    return this.cortesService.activar(id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.cortesService.remove(id);
  }
}
