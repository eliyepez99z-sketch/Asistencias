import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from './entities/user.entity.js';
import { CreateStaffDto } from './dto/create-staff.dto.js';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  findAll(@Query('rol') rol?: string) {
    return this.usersService.findAll(rol);
  }

  @Get(':id')
  async findById(@Param('id') id: string, @Req() req: any) {
    const allowed =
      req.user.rol === UserRole.ADMIN ||
      req.user.rol === UserRole.SUPER_ADMIN ||
      req.user.userId === id;
    if (!allowed) {
      throw new ForbiddenException('No puedes ver este usuario');
    }
    const user = await this.usersService.findById(id);
    if (!user) {
      return { message: 'Usuario no encontrado' };
    }
    const { password, ...result } = user as any;
    return result;
  }

  /**
   * Solo SUPER_ADMIN puede crear cuentas de PROFESOR y ADMIN.
   */
  @Post('staff')
  @Roles(UserRole.SUPER_ADMIN)
  createStaff(@Body() dto: CreateStaffDto) {
    return this.usersService.create({
      nombre: dto.nombre,
      email: dto.email,
      password: dto.password,
      rol: dto.rol,
    });
  }

  /**
   * Solo SUPER_ADMIN puede eliminar ADMIN y PROFESOR.
   * Protege contra auto-eliminación.
   */
  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    return this.usersService.remove(id, req.user.userId);
  }
}
