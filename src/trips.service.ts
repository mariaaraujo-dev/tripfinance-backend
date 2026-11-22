import { Injectable } from '@nestjs/common';
import { CreateTripDto } from './create-trip.dto';
import { UpdateTripDto } from './update-trip.dto';
import { convertToUTC } from './utils/timezone.util';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class TripsService {
  constructor(private prisma: PrismaService) {}

  async create(createTripDto: CreateTripDto) {
    const timezone = createTripDto.timezone || 'UTC';
    const tripDate = convertToUTC(new Date(), timezone);

    const newTrip = await this.prisma.trip.create({
      data: {
        destination: createTripDto.destination,
        fareAmount: createTripDto.fareAmount,
        timezone: createTripDto.timezone,
        tripDate: tripDate,
      },
    });

    return {
      message: 'Viagem registada com sucesso na base de dados!',
      trip: newTrip,
    };
  }

  async findAll() {
    return this.prisma.trip.findMany();
  }

  async update(id: string, updateTripDto: UpdateTripDto) {
    const updatedTrip = await this.prisma.trip.update({
      where: { id }, 
      data: updateTripDto,
    });

    return {
      message: 'Viagem atualizada com sucesso!',
      trip: updatedTrip,
    };
  }

  async remove(id: string) {
    const deletedTrip = await this.prisma.trip.delete({
      where: { id },
    });

    return {
      message: 'Viagem apagada com sucesso da base de dados!',
      trip: deletedTrip,
    };
  }
}