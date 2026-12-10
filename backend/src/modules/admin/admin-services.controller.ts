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
import { AdminTokenGuard } from '../../common/guards/admin-token.guard.js';
import { Throttle } from '../../common/throttle/throttle.js';
import type {
  AdminHelpRequestDto,
  AdminVolunteerDto,
  HelpRequestStatus,
  VolunteerStatus,
} from '../free-services/free-services.types.js';
import { AdminServicesService } from './admin-services.service.js';
import {
  AdminListRequestsQuery,
  AdminListVolunteersQuery,
  UpdateHelpRequestDto,
  UpdateVolunteerDto,
} from './dto/admin-services.dto.js';

/** Free services in the admin page: volunteers to check, and requests to connect. */
@Controller('admin')
@UseGuards(AdminTokenGuard)
// Few tries per minute, to slow down anyone guessing the token.
@Throttle(60, 60_000)
export class AdminServicesController {
  constructor(private readonly admin: AdminServicesService) {}

  // ---------- Volunteers ----------

  @Get('volunteers')
  listVolunteers(
    @Query() query: AdminListVolunteersQuery,
  ): Promise<AdminVolunteerDto[]> {
    return this.admin.listVolunteers(query.status, query.service);
  }

  /** { pending, approved, paused, rejected } */
  @Get('volunteers/counts')
  volunteerCounts(): Promise<Record<VolunteerStatus, number>> {
    return this.admin.volunteerCounts();
  }

  @Patch('volunteers/:id')
  updateVolunteer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateVolunteerDto,
  ): Promise<AdminVolunteerDto> {
    return this.admin.updateVolunteer(id, dto);
  }

  @Delete('volunteers/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteVolunteer(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.admin.deleteVolunteer(id);
  }

  // ---------- Help requests ----------

  @Get('requests')
  listRequests(
    @Query() query: AdminListRequestsQuery,
  ): Promise<AdminHelpRequestDto[]> {
    return this.admin.listRequests(query.status);
  }

  /** { new, matched, done, closed } */
  @Get('requests/counts')
  requestCounts(): Promise<Record<HelpRequestStatus, number>> {
    return this.admin.requestCounts();
  }

  /** Approved volunteers who could take this request, best first. */
  @Get('requests/:id/candidates')
  candidates(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AdminVolunteerDto[]> {
    return this.admin.candidates(id);
  }

  @Patch('requests/:id')
  updateRequest(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHelpRequestDto,
  ): Promise<AdminHelpRequestDto> {
    return this.admin.updateRequest(id, dto);
  }

  @Delete('requests/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteRequest(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.admin.deleteRequest(id);
  }
}
