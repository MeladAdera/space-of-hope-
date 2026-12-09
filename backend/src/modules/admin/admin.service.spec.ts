import type { LeavesRepository } from '../leaves/leaves.repository.js';
import { AdminService } from './admin.service.js';

function setup(rows: { status: string; count: number }[]) {
  const repo = { countByStatus: vi.fn().mockResolvedValue(rows) };
  return new AdminService(repo as unknown as LeavesRepository);
}

describe('AdminService.counts', () => {
  it('returns the count of every status', async () => {
    const service = setup([
      { status: 'pending', count: 4 },
      { status: 'published', count: 12 },
      { status: 'rejected', count: 2 },
    ]);
    await expect(service.counts()).resolves.toEqual({
      pending: 4,
      published: 12,
      rejected: 2,
    });
  });

  it('fills a status with no leaves with 0', async () => {
    const service = setup([{ status: 'published', count: 9 }]);
    await expect(service.counts()).resolves.toEqual({
      pending: 0,
      published: 9,
      rejected: 0,
    });
  });
});
