import { IsIn, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { Trim } from '../../free-services/dto/contact.js';
import {
  HELP_REQUEST_STATUSES,
  type HelpRequestStatus,
  SERVICE_KINDS,
  type ServiceKind,
  VOLUNTEER_STATUSES,
  type VolunteerStatus,
} from '../../free-services/free-services.types.js';

export class AdminListVolunteersQuery {
  @IsOptional()
  @IsIn(VOLUNTEER_STATUSES)
  status: VolunteerStatus = 'pending';

  /** Only volunteers who offer this service. */
  @IsOptional()
  @IsIn(SERVICE_KINDS)
  service?: ServiceKind;
}

export class UpdateVolunteerDto {
  @IsOptional()
  @IsIn(VOLUNTEER_STATUSES)
  status?: VolunteerStatus;

  /** The admin's own note (what was checked, when they are free…). An empty note clears it. */
  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}

export class AdminListRequestsQuery {
  @IsOptional()
  @IsIn(HELP_REQUEST_STATUSES)
  status: HelpRequestStatus = 'new';
}

export class UpdateHelpRequestDto {
  /** 'new' takes the volunteer off again (the admin page's «تراجع» uses it). */
  @IsOptional()
  @IsIn(HELP_REQUEST_STATUSES)
  status?: HelpRequestStatus;

  /** Connects an approved volunteer who offers this service. Alone, it also sets the status to 'matched'. */
  @IsOptional()
  @IsUUID()
  volunteerId?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}
