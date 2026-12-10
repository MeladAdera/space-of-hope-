import { HttpException, NotFoundException } from '@nestjs/common';
import type { VoterService } from '../../common/voter/voter.service.js';
import type { CreateLeafDto } from './dto/create-leaf.dto.js';
import type { LeavesRepository } from './leaves.repository.js';
import type { FeaturedLeafDto } from './leaf.types.js';
import {
  DAILY_LEAF_LIMIT,
  LeavesService,
  pickFeatured,
} from './leaves.service.js';

const VOTER = '11111111-1111-4111-8111-111111111111';
const leafInput = (extra: Partial<CreateLeafDto> = {}): CreateLeafDto => ({
  citySlug: 'homs',
  kind: 'wish',
  body: 'بتمنّى حديقة كبيرة',
  ...extra,
});
const dto = leafInput();

function setup(recentCount = 0) {
  const repo = {
    countByAuthorSince: vi.fn().mockResolvedValue(recentCount),
    create: vi.fn().mockResolvedValue({ id: 'new-id', status: 'published' }),
    findPublished: vi.fn().mockResolvedValue(undefined),
  };
  const voters = { hash: vi.fn((id: string) => `hash:${id}`) };
  const service = new LeavesService(
    repo as unknown as LeavesRepository,
    voters as unknown as VoterService,
  );
  return { service, repo };
}

describe('LeavesService.create', () => {
  it('saves the leaf with the hashed voter id, never the raw id', async () => {
    const { service, repo } = setup();
    await expect(service.create(dto, VOTER)).resolves.toEqual({
      id: 'new-id',
      status: 'published',
    });
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        authorHash: `hash:${VOTER}`,
        displayName: null,
      }),
    );
  });

  it('pretends to succeed for bots that fill the honeypot, and saves nothing', async () => {
    const { service, repo } = setup();
    const result = await service.create(
      leafInput({ website: 'spam.example' }),
      VOTER,
    );
    expect(result.status).toBe('published');
    expect(repo.create).not.toHaveBeenCalled();
  });

  it(`refuses the leaf after ${DAILY_LEAF_LIMIT} in 24 hours`, async () => {
    const { service, repo } = setup(DAILY_LEAF_LIMIT);
    const error = await service.create(dto, VOTER).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpException);
    expect((error as HttpException).getStatus()).toBe(429);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('answers 404 when the city does not exist', async () => {
    const { service, repo } = setup();
    repo.create.mockResolvedValue(undefined);
    await expect(service.create(dto, VOTER)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});

describe('LeavesService.getOne', () => {
  it('returns a published leaf', async () => {
    const { service, repo } = setup();
    const leaf = { id: 'a', kind: 'wish' } as FeaturedLeafDto;
    repo.findPublished.mockResolvedValue(leaf);
    await expect(service.getOne('a')).resolves.toBe(leaf);
  });

  it('answers 404 for a missing, pending or rejected leaf', async () => {
    const { service } = setup();
    await expect(service.getOne('a')).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('pickFeatured', () => {
  const leaf = (id: string, kind: FeaturedLeafDto['kind'], city: string) =>
    ({ id, kind, city: { slug: city, name: { ar: city } } }) as FeaturedLeafDto;

  it('takes one of each kind, in wish, need, better order', () => {
    const result = pickFeatured([
      leaf('1', 'need', 'homs'),
      leaf('2', 'better', 'aleppo'),
      leaf('3', 'wish', 'hama'),
    ]);
    expect(result.map((l) => l.kind)).toEqual(['wish', 'need', 'better']);
  });

  it('prefers a city that is not used yet, even if it has fewer votes', () => {
    const result = pickFeatured([
      leaf('w1', 'wish', 'latakia'),
      leaf('n1', 'need', 'latakia'),
      leaf('n2', 'need', 'homs'),
    ]);
    expect(result.map((l) => l.id)).toEqual(['w1', 'n2']);
  });

  it('falls back to the best leaf when every city is used', () => {
    const result = pickFeatured([
      leaf('w1', 'wish', 'latakia'),
      leaf('n1', 'need', 'latakia'),
    ]);
    expect(result.map((l) => l.id)).toEqual(['w1', 'n1']);
  });
});
