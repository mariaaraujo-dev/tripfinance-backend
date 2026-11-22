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
});