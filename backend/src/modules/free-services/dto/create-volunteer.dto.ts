import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  Equals,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { SERVICE_KINDS, type ServiceKind } from '../free-services.types.js';
import { CONTACT_PATTERN, Trim } from './contact.js';

export class CreateVolunteerDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(SERVICE_KINDS.length)
  @ArrayUnique()
  @IsIn(SERVICE_KINDS, { each: true })
  services: ServiceKind[];

  @Trim()
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name: string;

  /** Where they can help in person. Leave it out when they only help online. */
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  citySlug?: string;

  /** Can help from anywhere. A volunteer needs a city, or this, or both. */
  @IsOptional()
  @IsBoolean()
  online?: boolean;

  @Trim()
  @IsString()
  @MaxLength(100)
  @Matches(CONTACT_PATTERN, {
    message: 'contact must be a phone number or an email',
  })
  contact: string;

  @Trim()
  @IsString()
  @MinLength(10)
  @MaxLength(400)
  experience: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  availability?: string;

  /** They agree that the team contacts them and shares their contact with the person they help. */
  @Equals(true)
  consent: boolean;

  /** Honeypot: hidden in the form. People leave it empty; bots fill it. */
  @IsOptional()
  @IsString()
  website?: string;
}
