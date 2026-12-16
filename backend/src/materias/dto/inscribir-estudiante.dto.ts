import { IsEmail, IsOptional, IsUUID } from 'class-validator';

export class InscribirEstudianteDto {
  @IsOptional()
  @IsUUID('4')
  estudianteId?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}
