import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Throttle } from '../../common/throttle/throttle.js';
import { VoterId } from '../../common/voter/voter-id.decorator.js';
import { CreateLeafDto } from './dto/create-leaf.dto.js';
import type { FeaturedLeafDto } from './leaf.types.js';
import {
  type CreatedLeaf,
  LeavesService,
  type MeTooResult,
} from './leaves.service.js';

const MINUTE = 60_000;

@Controller('leaves')
export class LeavesController {
  constructor(private readonly leaves: LeavesService) {}

  @Get('featured')
  listFeatured(): Promise<FeaturedLeafDto[]> {
    return this.leaves.listFeatured();
  }

  // After 'featured', so that word is not read as an id.
  @Get(':id')
  getOne(@Param('id', ParseUUIDPipe) id: string): Promise<FeaturedLeafDto> {
    return this.leaves.getOne(id);
  }

  @Post()
  @Throttle(5, MINUTE)
  create(
    @Body() dto: CreateLeafDto,
    @VoterId() voterId: string,
  ): Promise<CreatedLeaf> {
    return this.leaves.create(dto, voterId);
  }

  @Post(':id/me-too')
  @Throttle(30, MINUTE)
  addMeToo(
    @Param('id', ParseUUIDPipe) id: string,
    @VoterId() voterId: string,
  ): Promise<MeTooResult> {
    return this.leaves.addMeToo(id, voterId);
  }

  @Delete(':id/me-too')
  @Throttle(30, MINUTE)
  removeMeToo(
    @Param('id', ParseUUIDPipe) id: string,
    @VoterId() voterId: string,
  ): Promise<MeTooResult> {
    return this.leaves.removeMeToo(id, voterId);
  }
}
