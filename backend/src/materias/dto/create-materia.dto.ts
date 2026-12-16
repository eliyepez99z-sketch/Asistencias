import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';

export class CreateMateriaDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsOptional()
  @IsString()
  grupo?: string;

  @IsOptional()
  @IsUUID('4', { message: 'profesorId debe ser un UUID válido' })
  profesorId?: string;

  @IsOptional()
  @IsUUID('4', { message: 'corteId debe ser un UUID válido' })
  corteId?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(7)
  diasSemana?: number;
}
