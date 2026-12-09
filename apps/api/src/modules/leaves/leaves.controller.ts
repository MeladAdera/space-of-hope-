import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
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

  @Post()
  @Throttle({ default: { limit: 5, ttl: MINUTE } })
  create(
    @Body() dto: CreateLeafDto,
    @VoterId() voterId: string,
  ): Promise<CreatedLeaf> {
    return this.leaves.create(dto, voterId);
  }

  @Post(':id/me-too')
  @Throttle({ default: { limit: 30, ttl: MINUTE } })
  addMeToo(
    @Param('id', ParseUUIDPipe) id: string,
    @VoterId() voterId: string,
  ): Promise<MeTooResult> {
    return this.leaves.addMeToo(id, voterId);
  }

  @Delete(':id/me-too')
  @Throttle({ default: { limit: 30, ttl: MINUTE } })
  removeMeToo(
    @Param('id', ParseUUIDPipe) id: string,
    @VoterId() voterId: string,
  ): Promise<MeTooResult> {
    return this.leaves.removeMeToo(id, voterId);
  }
}
