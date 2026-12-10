import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FreeServicesRepository } from '../free-services/free-services.repository.js';
import {
  type AdminHelpRequestDto,
  type AdminVolunteerDto,
  HELP_REQUEST_STATUSES,
  type HelpRequestStatus,
  type ServiceKind,
  VOLUNTEER_STATUSES,
  type VolunteerStatus,
} from '../free-services/free-services.types.js';
import type {
  UpdateHelpRequestDto,
  UpdateVolunteerDto,
} from './dto/admin-services.dto.js';

/** Turns `[{ status, count }]` into a count for every status, with 0 for the missing ones. */
export function fillCounts<S extends string>(
  statuses: readonly S[],
  rows: { status: S; count: number }[],
): Record<S, number> {
  const counts = Object.fromEntries(statuses.map((s) => [s, 0])) as Record<
    S,
    number
  >;
  for (const row of rows) counts[row.status] = row.count;
  return counts;
}

/** An empty note clears it: the database keeps null, not "". */
const note = (value: string | undefined) =>
  value === undefined ? undefined : value || null;

/**
 * The admin side of free services: check volunteers, and connect each request to one of them.
 *
 * Request rules:
 * - Connecting a volunteer needs one who is approved and offers the request's service.
 * - Sending a volunteer id alone moves a "new" request to "matched".
 * - Back to "new" takes the volunteer off (undo).
 * - "matched" always has a volunteer. "done" and "closed" keep theirs, if any.
 */
@Injectable()
export class AdminServicesService {
  constructor(private readonly repo: FreeServicesRepository) {}

  // ---------- Volunteers ----------

  listVolunteers(
    status: VolunteerStatus,
    service?: ServiceKind,
  ): Promise<AdminVolunteerDto[]> {
    return this.repo.listVolunteers(status, service ?? null);
  }

  async volunteerCounts(): Promise<Record<VolunteerStatus, number>> {
    return fillCounts(
      VOLUNTEER_STATUSES,
      await this.repo.countVolunteersByStatus(),
    );
  }

  async updateVolunteer(
    id: string,
    dto: UpdateVolunteerDto,
  ): Promise<AdminVolunteerDto> {
    await this.volunteerOrThrow(id);
    if (dto.status === undefined && dto.adminNote === undefined) {
      throw new BadRequestException('Nothing to update');
    }
    await this.repo.updateVolunteer(id, dto.status, note(dto.adminNote));
    return this.volunteerOrThrow(id);
  }

  async deleteVolunteer(id: string): Promise<void> {
    if (!(await this.repo.deleteVolunteer(id)))
      throw new NotFoundException('Volunteer not found');
  }

  // ---------- Help requests ----------

  listRequests(status: HelpRequestStatus): Promise<AdminHelpRequestDto[]> {
    return this.repo.listRequests(status);
  }

  async requestCounts(): Promise<Record<HelpRequestStatus, number>> {
    return fillCounts(
      HELP_REQUEST_STATUSES,
      await this.repo.countRequestsByStatus(),
    );
  }

  async candidates(id: string): Promise<AdminVolunteerDto[]> {
    await this.requestOrThrow(id);
    return this.repo.listCandidates(id);
  }

  async updateRequest(
    id: string,
    dto: UpdateHelpRequestDto,
  ): Promise<AdminHelpRequestDto> {
    const request = await this.requestOrThrow(id);
    if (
      dto.status === undefined &&
      dto.volunteerId === undefined &&
      dto.adminNote === undefined
    ) {
      throw new BadRequestException('Nothing to update');
    }

    if (dto.volunteerId !== undefined) {
      const volunteer = await this.repo.findVolunteer(dto.volunteerId);
      if (
        !volunteer ||
        volunteer.status !== 'approved' ||
        !volunteer.services.includes(request.service)
      ) {
        throw new BadRequestException(
          'The volunteer must be approved and offer this service',
        );
      }
    }

    const status =
      dto.status ??
      (dto.volunteerId !== undefined && request.status === 'new'
        ? 'matched'
        : request.status);
    const volunteerId =
      status === 'new'
        ? null
        : (dto.volunteerId ?? request.volunteer?.id ?? null);
    if (status === 'matched' && !volunteerId) {
      throw new BadRequestException('Choose a volunteer first');
    }

    await this.repo.updateRequest(id, status, volunteerId, note(dto.adminNote));
    return this.requestOrThrow(id);
  }

  async deleteRequest(id: string): Promise<void> {
    if (!(await this.repo.deleteRequest(id)))
      throw new NotFoundException('Request not found');
  }

  private async volunteerOrThrow(id: string): Promise<AdminVolunteerDto> {
    const volunteer = await this.repo.findVolunteer(id);
    if (!volunteer) throw new NotFoundException('Volunteer not found');
    return volunteer;
  }

  private async requestOrThrow(id: string): Promise<AdminHelpRequestDto> {
    const request = await this.repo.findRequest(id);
    if (!request) throw new NotFoundException('Request not found');
    return request;
  }
}
