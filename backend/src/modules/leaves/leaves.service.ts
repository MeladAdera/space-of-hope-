import { randomUUID } from 'node:crypto';
import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VoterService } from '../../common/voter/voter.service.js';
import type { CreateLeafDto } from './dto/create-leaf.dto.js';
import {
  type FeaturedLeafDto,
  LEAF_KINDS,
  type LeafKind,
  type LeafStatus,
  type PublicLeafDto,
} from './leaf.types.js';
import { LeavesRepository } from './leaves.repository.js';

/** Most leaves one device can plant in 24 hours. */
export const DAILY_LEAF_LIMIT = 5;

/** How many top leaves we choose the home page examples from. */
const FEATURED_POOL_SIZE = 50;

/**
 * From leaves sorted best first, takes the best one of each kind,
 * preferring a city that is not used yet.
 */
export function pickFeatured(sorted: FeaturedLeafDto[]): FeaturedLeafDto[] {
  const usedCities = new Set<string>();
  const picked: FeaturedLeafDto[] = [];
  for (const kind of LEAF_KINDS) {
    const ofKind = sorted.filter((leaf) => leaf.kind === kind);
    const choice =
      ofKind.find((leaf) => !usedCities.has(leaf.city.slug)) ?? ofKind[0];
    if (!choice) continue;
    usedCities.add(choice.city.slug);
    picked.push(choice);
  }
  return picked;
}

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

  /** One leaf per kind (wish, need, better), from different cities when possible. */
  async listFeatured(): Promise<FeaturedLeafDto[]> {
    const top = await this.leaves.listTopPublished(FEATURED_POOL_SIZE);
    return pickFeatured(top);
  }

  /** One published leaf with its city, for its own link and share image. */
  async getOne(id: string): Promise<FeaturedLeafDto> {
    const leaf = await this.leaves.findPublished(id);
    if (!leaf) throw new NotFoundException('Leaf not found');
    return leaf;
  }

  /** New leaves go on the tree at once. The admin page can still reject or delete them afterwards. */
  async create(dto: CreateLeafDto, voterId: string): Promise<CreatedLeaf> {
    // A filled honeypot means a bot. Answer as if it worked, and save nothing.
    if (dto.website) return { id: randomUUID(), status: 'published' };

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
