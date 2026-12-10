import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service.js';
import type {
  AdminHelpRequestDto,
  AdminVolunteerDto,
  HelpRequestStatus,
  NewHelpRequest,
  NewVolunteer,
  ServiceKind,
  VolunteerStatus,
} from './free-services.types.js';

/** The two tables people can write to. Only for the daily limit; never built from user input. */
type AuthoredTable = 'volunteers' | 'help_requests';

/**
 * A volunteer row for the admin page, in camelCase. Needs `volunteers v LEFT JOIN cities c`.
 * `services` is cast to text[]: pg returns an array of a custom enum as one string like "{health,mind}".
 */
const VOLUNTEER_COLUMNS = `
  v.id,
  v.services::text[]   AS services,
  v.name,
  CASE WHEN c.id IS NULL THEN NULL ELSE json_build_object('slug', c.slug, 'name', c.name) END AS city,
  v.online,
  v.contact,
  v.experience,
  v.availability,
  v.status,
  v.admin_note         AS "adminNote",
  (SELECT count(*)::int FROM help_requests hr
    WHERE hr.volunteer_id = v.id AND hr.status = 'matched') AS "activeRequests",
  v.created_at         AS "createdAt",
  v.reviewed_at        AS "reviewedAt"`;

/** A request row for the admin page. Needs `help_requests r JOIN cities c LEFT JOIN volunteers v`. */
const REQUEST_COLUMNS = `
  r.id,
  r.service,
  json_build_object('slug', c.slug, 'name', c.name) AS city,
  r.body,
  r.contact,
  r.status,
  r.admin_note         AS "adminNote",
  CASE WHEN v.id IS NULL THEN NULL
       ELSE json_build_object('id', v.id, 'name', v.name, 'contact', v.contact) END AS volunteer,
  r.created_at         AS "createdAt",
  r.matched_at         AS "matchedAt",
  r.closed_at          AS "closedAt"`;

const REQUEST_FROM = `
  FROM help_requests r
  JOIN cities c ON c.id = r.city_id
  LEFT JOIN volunteers v ON v.id = r.volunteer_id`;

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

  // ---------- Admin: volunteers ----------

  /** Waiting volunteers oldest first (the work to do); the others newest first. */
  listVolunteers(status: VolunteerStatus, service: ServiceKind | null) {
    return this.db.query<AdminVolunteerDto>(
      `SELECT ${VOLUNTEER_COLUMNS}
         FROM volunteers v
         LEFT JOIN cities c ON c.id = v.city_id
        WHERE v.status = $1
          AND ($2::service_kind IS NULL OR $2::service_kind = ANY (v.services))
        ORDER BY v.created_at ${status === 'pending' ? 'ASC' : 'DESC'}
        LIMIT 500`,
      [status, service],
    );
  }

  findVolunteer(id: string) {
    return this.db.queryOne<AdminVolunteerDto>(
      `SELECT ${VOLUNTEER_COLUMNS}
         FROM volunteers v
         LEFT JOIN cities c ON c.id = v.city_id
        WHERE v.id = $1`,
      [id],
    );
  }

  /** A status with no volunteers is missing from the rows. */
  countVolunteersByStatus() {
    return this.db.query<{ status: VolunteerStatus; count: number }>(
      `SELECT status, count(*)::int AS count FROM volunteers GROUP BY status`,
    );
  }

  /** `status`: undefined keeps it. `adminNote`: undefined keeps it, null clears it. */
  async updateVolunteer(
    id: string,
    status: VolunteerStatus | undefined,
    adminNote: string | null | undefined,
  ): Promise<void> {
    await this.db.query(
      `UPDATE volunteers
          SET status      = COALESCE($2::volunteer_status, status),
              -- Back to 'pending' means "not checked yet", so the review time is cleared.
              reviewed_at = CASE WHEN $2::volunteer_status IS NULL THEN reviewed_at
                                 WHEN $2::volunteer_status = 'pending' THEN NULL
                                 ELSE now() END,
              admin_note  = CASE WHEN $4 THEN $3 ELSE admin_note END
        WHERE id = $1`,
      [id, status ?? null, adminNote ?? null, adminNote !== undefined],
    );
  }

  /**
   * Deletes a volunteer (for example, when they ask us to). Their open requests go back to "new",
   * so the admin can connect them to someone else. Finished requests keep their text but lose the link.
   */
  async deleteVolunteer(id: string): Promise<boolean> {
    const rows = await this.db.query(
      `WITH reopened AS (
         UPDATE help_requests
            SET status = 'new', volunteer_id = NULL, matched_at = NULL
          WHERE volunteer_id = $1 AND status = 'matched'
       )
       DELETE FROM volunteers WHERE id = $1 RETURNING id`,
      [id],
    );
    return rows.length > 0;
  }

  // ---------- Admin: help requests ----------

  /** New requests oldest first (the work to do); the others newest first. */
  listRequests(status: HelpRequestStatus) {
    return this.db.query<AdminHelpRequestDto>(
      `SELECT ${REQUEST_COLUMNS} ${REQUEST_FROM}
        WHERE r.status = $1
        ORDER BY r.created_at ${status === 'new' ? 'ASC' : 'DESC'}
        LIMIT 500`,
      [status],
    );
  }

  findRequest(id: string) {
    return this.db.queryOne<AdminHelpRequestDto>(
      `SELECT ${REQUEST_COLUMNS} ${REQUEST_FROM} WHERE r.id = $1`,
      [id],
    );
  }

  countRequestsByStatus() {
    return this.db.query<{ status: HelpRequestStatus; count: number }>(
      `SELECT status, count(*)::int AS count FROM help_requests GROUP BY status`,
    );
  }

  /**
   * Approved volunteers who offer the request's service, best first:
   * the same city, then those who help online, then those with fewer open requests.
   */
  listCandidates(requestId: string) {
    return this.db.query<AdminVolunteerDto>(
      `SELECT ${VOLUNTEER_COLUMNS}
         FROM help_requests r
         JOIN volunteers v ON v.status = 'approved' AND r.service = ANY (v.services)
         LEFT JOIN cities c ON c.id = v.city_id
        WHERE r.id = $1
        ORDER BY (v.city_id = r.city_id) DESC NULLS LAST,
                 v.online DESC,
                 "activeRequests" ASC,
                 v.created_at ASC
        LIMIT 50`,
      [requestId],
    );
  }

  /**
   * Writes the final state the service worked out. The times follow the status:
   * matched_at when the volunteer changes, closed_at when it is done or closed.
   */
  async updateRequest(
    id: string,
    status: HelpRequestStatus,
    volunteerId: string | null,
    adminNote: string | null | undefined,
  ): Promise<void> {
    await this.db.query(
      `UPDATE help_requests
          SET status       = $2::help_request_status,
              matched_at   = CASE WHEN $3::uuid IS NULL THEN NULL
                                  WHEN $3::uuid IS DISTINCT FROM volunteer_id THEN now()
                                  ELSE matched_at END,
              volunteer_id = $3::uuid,
              closed_at    = CASE WHEN $2::help_request_status IN ('done', 'closed')
                                  THEN COALESCE(closed_at, now()) ELSE NULL END,
              admin_note   = CASE WHEN $5 THEN $4 ELSE admin_note END
        WHERE id = $1`,
      [id, status, volunteerId, adminNote ?? null, adminNote !== undefined],
    );
  }

  async deleteRequest(id: string): Promise<boolean> {
    const rows = await this.db.query(
      `DELETE FROM help_requests WHERE id = $1 RETURNING id`,
      [id],
    );
    return rows.length > 0;
  }
}
