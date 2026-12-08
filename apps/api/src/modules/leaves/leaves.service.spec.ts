import { HttpException, NotFoundException } from '@nestjs/common';
import type { VoterService } from '../../common/voter/voter.service.js';
import type { CreateLeafDto } from './dto/create-leaf.dto.js';
import type { LeavesRepository } from './leaves.repository.js';
import { DAILY_LEAF_LIMIT, LeavesService } from './leaves.service.js';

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
    create: vi.fn().mockResolvedValue({ id: 'new-id', status: 'pending' }),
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
      status: 'pending',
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
    expect(result.status).toBe('pending');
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
