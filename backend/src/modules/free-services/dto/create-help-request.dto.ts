import {
  Equals,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { SERVICE_KINDS, type ServiceKind } from '../free-services.types.js';
import { CONTACT_PATTERN, Trim } from './contact.js';

export class CreateHelpRequestDto {
  @IsIn(SERVICE_KINDS)
  service: ServiceKind;

  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  citySlug: string;

  /** What they need, in a few lines. The form asks them not to write private details. */
  @Trim()
  @IsString()
  @MinLength(20)
  @MaxLength(500)
  body: string;

  @Trim()
  @IsString()
  @MaxLength(100)
  @Matches(CONTACT_PATTERN, {
    message: 'contact must be a phone number or an email',
  })
  contact: string;

  /** They agree that we share their contact with the volunteer who helps them. */
  @Equals(true)
  consent: boolean;

  /** Honeypot: hidden in the form. People leave it empty; bots fill it. */
  @IsOptional()
  @IsString()
  website?: string;
}
