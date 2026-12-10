import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VoterService } from '../../common/voter/voter.service.js';
import type { CreateHelpRequestDto } from './dto/create-help-request.dto.js';
import type { CreateVolunteerDto } from './dto/create-volunteer.dto.js';
import { FreeServicesRepository } from './free-services.repository.js';

/** Most offers, and most requests, one device can send in 24 hours (each form on its own). */
export const DAILY_FORM_LIMIT = 3;

export interface Received {
  id: string;
}

@Injectable()
export class FreeServicesService {
  constructor(
    private readonly repo: FreeServicesRepository,
    private readonly voters: VoterService,
  ) {}

  /** A new volunteer waits as "pending" until the admin checks them. */
  async offer(dto: CreateVolunteerDto, voterId: string): Promise<Received> {
    // A filled honeypot means a bot. Answer as if it worked, and save nothing.
    if (dto.website) return { id: randomUUID() };

    const online = dto.online ?? false;
    if (!dto.citySlug && !online) {
      throw new BadRequestException('Choose a city, or online, or both');
    }
    const authorHash = await this.checkDailyLimit('volunteers', voterId);

    const created = await this.repo.createVolunteer({
      services: dto.services,
      name: dto.name,
      citySlug: dto.citySlug ?? null,
      online,
      contact: dto.contact,
      experience: dto.experience,
      availability: dto.availability || null,
      authorHash,
    });
    if (!created) throw new NotFoundException('City not found');
    return created;
  }

  /** A new request waits as "new" until the admin connects it to a volunteer. */
  async ask(dto: CreateHelpRequestDto, voterId: string): Promise<Received> {
    if (dto.website) return { id: randomUUID() };

    const authorHash = await this.checkDailyLimit('help_requests', voterId);
    const created = await this.repo.createHelpRequest({
      service: dto.service,
      citySlug: dto.citySlug,
      body: dto.body,
      contact: dto.contact,
      authorHash,
    });
    if (!created) throw new NotFoundException('City not found');
    return created;
  }

  /** For the page: how many checked volunteers there are. */
  async stats(): Promise<{ volunteers: number }> {
    return { volunteers: await this.repo.countApprovedVolunteers() };
  }

  /** Returns the device's hash, or throws 429 when it already sent DAILY_FORM_LIMIT today. */
  private async checkDailyLimit(
    table: 'volunteers' | 'help_requests',
    voterId: string,
  ): Promise<string> {
    const authorHash = this.voters.hash(voterId);
    if (
      (await this.repo.countByAuthorSince(table, authorHash, 24)) >=
      DAILY_FORM_LIMIT
    ) {
      throw new HttpException(
        'Daily limit reached',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return authorHash;
  }
}
