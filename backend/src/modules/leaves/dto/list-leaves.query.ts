import { IsIn, IsOptional } from 'class-validator';
import { LEAF_KINDS, type LeafKind } from '../leaf.types.js';

export class ListLeavesQuery {
  @IsOptional()
  @IsIn(LEAF_KINDS)
  kind?: LeafKind;
}
