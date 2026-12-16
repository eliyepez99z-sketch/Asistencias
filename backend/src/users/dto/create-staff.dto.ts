import { IsEmail, IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { UserRole } from '../entities/user.entity.js';

export class CreateStaffDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password: string;

  @IsEnum([UserRole.ADMIN, UserRole.PROFESOR], {
    message: 'Solo se permite crear roles ADMIN o PROFESOR',
  })
  rol: UserRole.ADMIN | UserRole.PROFESOR;
}
