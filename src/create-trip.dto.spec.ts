import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTripDto } from './create-trip.dto';


describe('CreateTripDto', () => {
  it('deve passar com dados válidos', async () => {
    const dto = plainToInstance(CreateTripDto, {
      destination: 'New York',
      fareAmount: 45.50,
      timezone: 'America/New_York',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('deve falhar se o valor da corrida não for um número', async () => {
    const dto = plainToInstance(CreateTripDto, {
      destination: 'New York',
      fareAmount: 'valor-invalido',
      timezone: 'America/New_York',
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('deve passar com campos de telemetria e idempotência (offline-first)', async () => {
    const dto = plainToInstance(CreateTripDto, {
      clientUuid: 'trip_1734620000_abc123',
      destination: 'Curitiba',
      app: 'Uber',
      country: 'BR',
      baseFare: 30,
      tips: 5.5,
      fareAmount: '35.5', // testando conversão via @Type(() => Number)
      hours: 1.5,
      distance: 18.2,
      timezone: 'America/Sao_Paulo',
      tripDate: '2026-12-19T14:00:00.000Z',
    });

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('deve falhar se country for inválido ou baseFare for negativo', async () => {
    const dto = plainToInstance(CreateTripDto, {
      destination: 'Curitiba',
      country: 'AR',
      baseFare: -10,
      fareAmount: 20,
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});