import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AdminTokenGuard } from '../../common/guards/admin-token.guard.js';
import type { AdminLeafDto, LeafStatus } from '../leaves/leaf.types.js';
import { AdminService } from './admin.service.js';
import { AdminListLeavesQuery, UpdateLeafDto } from './dto/admin-leaves.dto.js';

@Controller('admin')
@UseGuards(AdminTokenGuard)
// Few tries per minute, to slow down anyone guessing the token.
@Throttle({ default: { limit: 60, ttl: 60_000 } })
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  /** Lets the admin page check a token before it shows anything. */
  @Get('session')
  @HttpCode(HttpStatus.NO_CONTENT)
  session(): void {}

  @Get('leaves')
  list(@Query() query: AdminListLeavesQuery): Promise<AdminLeafDto[]> {
    return this.admin.list(query.status);
  }

  /** The number of leaves in each tab: { pending, published, rejected }. */
  @Get('leaves/counts')
  counts(): Promise<Record<LeafStatus, number>> {
    return this.admin.counts();
  }

  @Patch('leaves/:id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLeafDto,
  ): Promise<AdminLeafDto> {
    return this.admin.update(id, dto);
  }

  @Delete('leaves/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.admin.delete(id);
  }
}
