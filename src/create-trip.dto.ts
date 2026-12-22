import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsIn,
  IsDateString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTripDto {
  @IsOptional()
  @IsString({ message: 'O clientUuid tem de ser um texto.' })
  clientUuid?: string;

  @IsString({ message: 'O destino tem de ser um texto.' })
  @IsNotEmpty({ message: 'O destino não pode estar vazio.' })
  destination: string;

  @IsOptional()
  @IsString({ message: 'A plataforma/app tem de ser um texto.' })
  app?: string;

  @IsOptional()
  @IsIn(['BR', 'US'], { message: 'O país deve ser BR ou US.' })
  country?: 'BR' | 'US';

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'A tarifa base tem de ser um número.' })
  @Min(0, { message: 'A tarifa base não pode ser negativa.' })
  baseFare?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'As gorjetas têm de ser um número.' })
  @Min(0, { message: 'As gorjetas não podem ser negativas.' })
  tips?: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'O valor da tarifa tem de ser um número.' })
  @Min(0, { message: 'O valor da tarifa não pode ser negativo.' })
  fareAmount: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'As horas têm de ser um número.' })
  @Min(0, { message: 'As horas não podem ser negativas.' })
  hours?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'A distância tem de ser um número.' })
  @Min(0, { message: 'A distância não pode ser negativa.' })
  distance?: number;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsDateString({}, { message: 'A data da viagem deve estar no formato ISO.' })
  tripDate?: string;
}