import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  LEAF_STATUSES,
  type AdminLeafDto,
  type LeafStatus,
} from '../leaves/leaf.types.js';
import { LeavesRepository } from '../leaves/leaves.repository.js';
import type { UpdateLeafDto } from './dto/admin-leaves.dto.js';

@Injectable()
export class AdminService {
  constructor(private readonly leaves: LeavesRepository) {}

  list(status: LeafStatus): Promise<AdminLeafDto[]> {
    return this.leaves.listByStatus(status);
  }

  /** The number of leaves in each tab. Every status is there, with 0 when it has none. */
  async counts(): Promise<Record<LeafStatus, number>> {
    const rows = await this.leaves.countByStatus();
    const counts = Object.fromEntries(
      LEAF_STATUSES.map((status) => [status, 0]),
    ) as Record<LeafStatus, number>;
    for (const row of rows) counts[row.status] = row.count;
    return counts;
  }

  async update(id: string, dto: UpdateLeafDto): Promise<AdminLeafDto> {
    const leaf = await this.getOrThrow(id);

    if (dto.status === undefined && dto.resolved === undefined) {
      throw new BadRequestException('Nothing to update');
    }
    if (dto.resolved !== undefined) {
      const finalStatus = dto.status ?? leaf.status;
      if (leaf.kind !== 'need' || finalStatus !== 'published') {
        throw new BadRequestException(
          'Only a published "need" leaf can be resolved',
        );
      }
    }

    if (dto.status) await this.leaves.setStatus(id, dto.status);
    if (dto.resolved !== undefined)
      await this.leaves.setResolved(id, dto.resolved);
    return this.getOrThrow(id);
  }

  async delete(id: string): Promise<void> {
    if (!(await this.leaves.delete(id)))
      throw new NotFoundException('Leaf not found');
  }

  private async getOrThrow(id: string): Promise<AdminLeafDto> {
    const leaf = await this.leaves.findForAdmin(id);
    if (!leaf) throw new NotFoundException('Leaf not found');
    return leaf;
  }
}
