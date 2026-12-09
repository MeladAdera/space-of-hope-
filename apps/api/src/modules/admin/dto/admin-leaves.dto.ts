import { IsBoolean, IsIn, IsOptional } from 'class-validator';
import { LEAF_STATUSES, type LeafStatus } from '../../leaves/leaf.types.js';

export class AdminListLeavesQuery {
  @IsOptional()
  @IsIn(LEAF_STATUSES)
  status: LeafStatus = 'pending';
}

export class UpdateLeafDto {
  /** 'pending' sends a leaf back to review (the admin page's «تراجع» uses it). */
  @IsOptional()
  @IsIn(LEAF_STATUSES)
  status?: LeafStatus;

  /** Only for published "need" leaves: marks it solved (a flower on the tree). */
  @IsOptional()
  @IsBoolean()
  resolved?: boolean;
}
