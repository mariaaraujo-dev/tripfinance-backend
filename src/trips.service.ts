import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateTripDto } from './create-trip.dto';
import { UpdateTripDto } from './update-trip.dto';
import { convertToUTC } from './utils/timezone.util';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class TripsService {
  constructor(private prisma: PrismaService) {}

  private ensureDriverToken(driverKey: unknown): string {
    if (driverKey === undefined || driverKey === null || driverKey === '') {
      throw new UnauthorizedException('Motorista não identificado no token.');
    }
    return String(driverKey).trim();
  }

  private async resolveDriverId(
    driverKey: unknown,
    country = 'BR',
    createIfMissing = false,
  ): Promise<string | null> {
    const key = this.ensureDriverToken(driverKey);

    // 1. Se já for um Driver.id válido (UUID), usa direto
    const byId = await this.prisma.driver.findUnique({
      where: { id: key },
      select: { id: true },
    });
    if (byId) {
      return byId.id;
    }

    // 2. Se vier um e-mail no token/controller, busca ou cria o Driver por e-mail
    if (key.includes('@')) {
      const normalizedEmail = key.toLowerCase();
      if (createIfMissing) {
        const driver = await this.prisma.driver.upsert({
          where: { email: normalizedEmail },
          update: {},
          create: {
            name: normalizedEmail.split('@')[0],
            email: normalizedEmail,
            country: country || 'BR',
          },
          select: { id: true },
        });
        return driver.id;
      }

      const driver = await this.prisma.driver.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });
      return driver?.id ?? null;
    }

    // 3. Se vier o ID numérico de User (ex.: "1"), busca o e-mail em User e vincula em Driver
    if (/^\d+$/.test(key)) {
      const user = await this.prisma.user.findUnique({
        where: { id: Number(key) },
        select: { email: true },
      });

      if (user?.email) {
        const normalizedEmail = user.email.toLowerCase();
        if (createIfMissing) {
          const driver = await this.prisma.driver.upsert({
            where: { email: normalizedEmail },
            update: {},
            create: {
              name: normalizedEmail.split('@')[0],
              email: normalizedEmail,
              country: country || 'BR',
            },
            select: { id: true },
          });
          return driver.id;
        }

        const driver = await this.prisma.driver.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        });
        return driver?.id ?? null;
      }
    }

    return null;
  }

  async create(driverId: string, createTripDto: CreateTripDto) {
    const country = createTripDto.country || 'BR';
    const ownerId = await this.resolveDriverId(driverId, country, true);

    if (!ownerId) {
      throw new UnauthorizedException(
        'Não foi possível vincular o token a um motorista válido.',
      );
    }

    const timezone = createTripDto.timezone || 'UTC';
    const tripDate = createTripDto.tripDate
      ? new Date(createTripDto.tripDate)
      : convertToUTC(new Date(), timezone);

    const baseFare = Number(createTripDto.baseFare ?? createTripDto.fareAmount ?? 0);
    const tips = Number(createTripDto.tips ?? 0);
    const fareAmount =
      createTripDto.fareAmount !== undefined
        ? Number(createTripDto.fareAmount)
        : baseFare + tips;

    const payload = {
      destination: createTripDto.destination || createTripDto.app || 'Uber',
      app: createTripDto.app || createTripDto.destination || 'Uber',
      country,
      baseFare,
      tips,
      fareAmount,
      hours: Number(createTripDto.hours ?? 0),
      distance: Number(createTripDto.distance ?? 0),
      timezone,
      tripDate,
      driverId: ownerId,
    };

    if (createTripDto.clientUuid) {
      const existing = await this.prisma.trip.findUnique({
        where: { clientUuid: createTripDto.clientUuid },
      });

      if (existing) {
        if (existing.driverId !== ownerId) {
          throw new UnauthorizedException('Registro pertence a outro motorista.');
        }
        return {
          message: 'Viagem já sincronizada (idempotência aplicada).',
          trip: existing,
        };
      }

      const upsertedTrip = await this.prisma.trip.upsert({
        where: { clientUuid: createTripDto.clientUuid },
        create: {
          ...payload,
          clientUuid: createTripDto.clientUuid,
        },
        update: {},
      });

      return {
        message: 'Viagem registada com sucesso na base de dados!',
        trip: upsertedTrip,
      };
    }

    const newTrip = await this.prisma.trip.create({
      data: payload,
    });

    return {
      message: 'Viagem registada com sucesso na base de dados!',
      trip: newTrip,
    };
  }

  async findAll(driverId: string) {
    const ownerId = await this.resolveDriverId(driverId, 'BR', false);
    if (!ownerId) {
      return [];
    }

    return this.prisma.trip.findMany({
      where: { driverId: ownerId },
      orderBy: [{ tripDate: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async update(driverId: string, id: string, updateTripDto: UpdateTripDto) {
    const ownerId = await this.resolveDriverId(driverId, 'BR', false);
    if (!ownerId) {
      throw new NotFoundException('Viagem não encontrada para este motorista.');
    }

    const existing = await this.prisma.trip.findFirst({
      where: { id, driverId: ownerId },
    });

    if (!existing) {
      throw new NotFoundException('Viagem não encontrada para este motorista.');
    }

    const updatedTrip = await this.prisma.trip.update({
      where: { id: existing.id },
      data: {
        ...updateTripDto,
        driverId: ownerId, // Impede transferência de posse via payload
      },
    });

    return {
      message: 'Viagem atualizada com sucesso!',
      trip: updatedTrip,
    };
  }

  async remove(driverId: string, id: string) {
    const ownerId = await this.resolveDriverId(driverId, 'BR', false);
    if (!ownerId) {
      throw new NotFoundException('Viagem não encontrada para este motorista.');
    }

    const deleted = await this.prisma.trip.deleteMany({
      where: { id, driverId: ownerId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException('Viagem não encontrada para este motorista.');
    }

    return {
      message: 'Viagem apagada com sucesso da base de dados!',
      deletedCount: deleted.count,
    };
  }
}