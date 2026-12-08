import { IsBoolean, IsIn, IsOptional } from 'class-validator';
import { LEAF_STATUSES, type LeafStatus } from '../../leaves/leaf.types.js';

export class AdminListLeavesQuery {
  @IsOptional()
  @IsIn(LEAF_STATUSES)
  status: LeafStatus = 'pending';
}

export class UpdateLeafDto {
  @IsOptional()
  @IsIn(['published', 'rejected'])
  status?: Exclude<LeafStatus, 'pending'>;

  /** Only for published "need" leaves: marks it solved (a flower on the tree). */
  @IsOptional()
  @IsBoolean()
  resolved?: boolean;
}
