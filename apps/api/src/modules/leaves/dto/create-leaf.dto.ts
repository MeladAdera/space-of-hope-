import { Transform } from 'class-transformer';
import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { LEAF_KINDS, type LeafKind } from '../leaf.types.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateLeafDto {
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  citySlug: string;

  @IsIn(LEAF_KINDS)
  kind: LeafKind;

  @Transform(trim)
  @IsString()
  @MinLength(10)
  @MaxLength(280)
  body: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(40)
  displayName?: string;

  /** Honeypot: hidden in the form. People leave it empty; bots fill it. */
  @IsOptional()
  @IsString()
  website?: string;
}
