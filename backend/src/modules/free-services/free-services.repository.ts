import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service.js';
import type { NewHelpRequest, NewVolunteer } from './free-services.types.js';

/** The two tables people can write to. Only for the daily limit; never built from user input. */
type AuthoredTable = 'volunteers' | 'help_requests';

@Injectable()
export class FreeServicesRepository {
  constructor(private readonly db: DatabaseService) {}

  // ---------- Public ----------

  async countByAuthorSince(
    table: AuthoredTable,
    authorHash: string,
    hours: number,
  ): Promise<number> {
    const row = await this.db.queryOne<{ count: number }>(
      `SELECT count(*)::int AS count
         FROM ${table === 'volunteers' ? 'volunteers' : 'help_requests'}
        WHERE author_hash = $1
          AND created_at > now() - make_interval(hours => $2)`,
      [authorHash, hours],
    );
    return row?.count ?? 0;
  }

  /** Saves a new volunteer as "pending". Returns undefined when a city was given but does not exist. */
  createVolunteer(v: NewVolunteer) {
    return this.db.queryOne<{ id: string }>(
      `INSERT INTO volunteers (services, name, city_id, online, contact, experience, availability, author_hash)
       SELECT $1::service_kind[], $2, c.id, $4, $5, $6, $7, $8
         FROM (SELECT $3::text AS slug) s
         LEFT JOIN cities c ON c.slug = s.slug
        WHERE s.slug IS NULL OR c.id IS NOT NULL
       RETURNING id`,
      [
        v.services,
        v.name,
        v.citySlug,
        v.online,
        v.contact,
        v.experience,
        v.availability,
        v.authorHash,
      ],
    );
  }

  /** Saves a new request as "new". Returns undefined when the city does not exist. */
  createHelpRequest(r: NewHelpRequest) {
    return this.db.queryOne<{ id: string }>(
      `INSERT INTO help_requests (service, city_id, body, contact, author_hash)
       SELECT $1::service_kind, c.id, $3, $4, $5 FROM cities c WHERE c.slug = $2
       RETURNING id`,
      [r.service, r.citySlug, r.body, r.contact, r.authorHash],
    );
  }

  async countApprovedVolunteers(): Promise<number> {
    const row = await this.db.queryOne<{ count: number }>(
      `SELECT count(*)::int AS count FROM volunteers WHERE status = 'approved'`,
    );
    return row?.count ?? 0;
  }
}
