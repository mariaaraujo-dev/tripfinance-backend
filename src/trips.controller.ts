import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ValidationPipe,
  UsePipes,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { TripsService } from './trips.service';
import { CreateTripDto } from './create-trip.dto';
import { UpdateTripDto } from './update-trip.dto';
import { JwtAuthGuard } from './auth/jwt-auth.guard'; // ajuste o caminho se seu guard tiver outro nome

interface AuthenticatedRequest extends Request {
  user: {
    sub?: string;
    id?: string;
    driverId?: string;
  };
}

@Controller('trips')
@UseGuards(JwtAuthGuard)
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  private getDriverId(req: AuthenticatedRequest): string {
    return req.user.driverId || req.user.sub || req.user.id || '';
  }

  @Post()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createTripDto: CreateTripDto,
  ) {
    return this.tripsService.create(this.getDriverId(req), createTripDto);
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.tripsService.findAll(this.getDriverId(req));
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() updateTripDto: UpdateTripDto,
  ) {
    return this.tripsService.update(this.getDriverId(req), id, updateTripDto);
  }

  @Delete(':id')
  remove(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.tripsService.remove(this.getDriverId(req), id);
  }
}