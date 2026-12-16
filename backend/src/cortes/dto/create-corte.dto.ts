import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateCorteDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre del corte es obligatorio' })
  nombre: string;

  @IsIn([2, 3, 4], { message: 'La duración debe ser 2, 3 o 4 meses' })
  duracionMeses: number;

  @IsDateString({}, { message: 'fechaInicio debe ser una fecha válida (YYYY-MM-DD)' })
  fechaInicio: string;

  @IsDateString({}, { message: 'fechaFin debe ser una fecha válida (YYYY-MM-DD)' })
  fechaFin: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(7)
  diasClaseSemana?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  porcentajeMaxInasistencia?: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
