import { randomUUID } from 'node:crypto';
import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VoterService } from '../../common/voter/voter.service.js';
import type { CreateLeafDto } from './dto/create-leaf.dto.js';
import type { LeafKind, LeafStatus, PublicLeafDto } from './leaf.types.js';
import { LeavesRepository } from './leaves.repository.js';

/** Most leaves one device can plant in 24 hours. */
export const DAILY_LEAF_LIMIT = 5;

export interface CreatedLeaf {
  id: string;
  status: LeafStatus;
}

export interface MeTooResult {
  meToo: boolean;
  meTooCount: number;
}

@Injectable()
export class LeavesService {
  constructor(
    private readonly leaves: LeavesRepository,
    private readonly voters: VoterService,
  ) {}

  listPublished(
    cityId: number,
    kind?: LeafKind,
    voterId?: string,
  ): Promise<PublicLeafDto[]> {
    const voterHash = voterId ? this.voters.hash(voterId) : null;
    return this.leaves.listPublished(cityId, kind ?? null, voterHash);
  }

  /** New leaves wait for review; they are not public until an admin publishes them. */
  async create(dto: CreateLeafDto, voterId: string): Promise<CreatedLeaf> {
    // A filled honeypot means a bot. Answer as if it worked, and save nothing.
    if (dto.website) return { id: randomUUID(), status: 'pending' };

    const authorHash = this.voters.hash(voterId);
    if (
      (await this.leaves.countByAuthorSince(authorHash, 24)) >= DAILY_LEAF_LIMIT
    ) {
      throw new HttpException(
        'Daily limit reached',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const created = await this.leaves.create({
      citySlug: dto.citySlug,
      kind: dto.kind,
      body: dto.body,
      displayName: dto.displayName || null,
      authorHash,
    });
    if (!created) throw new NotFoundException('City not found');
    return created;
  }

  async addMeToo(leafId: string, voterId: string): Promise<MeTooResult> {
    const count = await this.leaves.addMeToo(leafId, this.voters.hash(voterId));
    if (count === undefined) throw new NotFoundException('Leaf not found');
    return { meToo: true, meTooCount: count };
  }

  async removeMeToo(leafId: string, voterId: string): Promise<MeTooResult> {
    const count = await this.leaves.removeMeToo(
      leafId,
      this.voters.hash(voterId),
    );
    if (count === undefined) throw new NotFoundException('Leaf not found');
    return { meToo: false, meTooCount: count };
  }
}
