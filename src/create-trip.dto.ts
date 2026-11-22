import { IsString, IsNotEmpty, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateTripDto {
  @IsString({ message: 'O destino tem de ser um texto.' })
  @IsNotEmpty({ message: 'O destino não pode estar vazio.' })
  destination: string;

  @IsNumber({}, { message: 'O valor da tarifa tem de ser um número.' })
  @Min(0, { message: 'O valor da tarifa não pode ser negativo.' })
  fareAmount: number;

  @IsString()
  @IsOptional()
  timezone?: string;
}