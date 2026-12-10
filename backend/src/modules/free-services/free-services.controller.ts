import { Body, Controller, Get, Post } from '@nestjs/common';
import { Throttle } from '../../common/throttle/throttle.js';
import { VoterId } from '../../common/voter/voter-id.decorator.js';
import { CreateHelpRequestDto } from './dto/create-help-request.dto.js';
import { CreateVolunteerDto } from './dto/create-volunteer.dto.js';
import { FreeServicesService, type Received } from './free-services.service.js';

const MINUTE = 60_000;

/** The free services page: volunteers offer help, people ask for it. */
@Controller('services')
export class FreeServicesController {
  constructor(private readonly services: FreeServicesService) {}

  @Get('stats')
  stats(): Promise<{ volunteers: number }> {
    return this.services.stats();
  }

  @Post('volunteers')
  @Throttle(5, MINUTE)
  offer(
    @Body() dto: CreateVolunteerDto,
    @VoterId() voterId: string,
  ): Promise<Received> {
    return this.services.offer(dto, voterId);
  }

  @Post('requests')
  @Throttle(5, MINUTE)
  ask(
    @Body() dto: CreateHelpRequestDto,
    @VoterId() voterId: string,
  ): Promise<Received> {
    return this.services.ask(dto, voterId);
  }
}
