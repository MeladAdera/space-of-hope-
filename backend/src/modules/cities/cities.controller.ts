import { Controller, Get, Param, Query } from '@nestjs/common';
import { OptionalVoterId } from '../../common/voter/voter-id.decorator.js';
import { ListLeavesQuery } from '../leaves/dto/list-leaves.query.js';
import type { PublicLeafDto } from '../leaves/leaf.types.js';
import { LeavesService } from '../leaves/leaves.service.js';
import { CitiesService } from './cities.service.js';
import { type CityDto, toCityDto } from './city.types.js';

@Controller('cities')
export class CitiesController {
  constructor(
    private readonly cities: CitiesService,
    private readonly leaves: LeavesService,
  ) {}

  @Get()
  async findAll(): Promise<CityDto[]> {
    return (await this.cities.findAll()).map(toCityDto);
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string): Promise<CityDto> {
    return toCityDto(await this.cities.getBySlug(slug));
  }

  @Get(':slug/leaves')
  async findLeaves(
    @Param('slug') slug: string,
    @Query() query: ListLeavesQuery,
    @OptionalVoterId() voterId?: string,
  ): Promise<PublicLeafDto[]> {
    const city = await this.cities.getBySlug(slug);
    return this.leaves.listPublished(city.id, query.kind, voterId);
  }
}
