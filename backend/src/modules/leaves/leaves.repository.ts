import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service.js';
import type {
  AdminLeafDto,
  FeaturedLeafDto,
  LeafKind,
  LeafStatus,
  NewLeaf,
  PublicLeafDto,
} from './leaf.types.js';

/** The columns both visitors and admins see, already in camelCase. */
const LEAF_COLUMNS = `
  l.id,
  l.kind,
  l.body,
  l.display_name              AS "displayName",
  l.is_example                AS "isExample",
  l.me_too_count              AS "meTooCount",
  (l.resolved_at IS NOT NULL) AS "resolved",
  l.created_at                AS "createdAt"`;

const PUBLIC_LIST_LIMIT = 200;

@Injectable()
export class LeavesRepository {
  constructor(private readonly db: DatabaseService) {}

  // ---------- Public ----------

  listPublished(
    cityId: number,
    kind: LeafKind | null,
    voterHash: string | null,
  ) {
    return this.db.query<PublicLeafDto>(
      `SELECT ${LEAF_COLUMNS},
              EXISTS (SELECT 1 FROM me_too m WHERE m.leaf_id = l.id AND m.voter_hash = $3) AS "meToo"
         FROM leaves l
        WHERE l.city_id = $1
          AND l.status = 'published'
          AND ($2::leaf_kind IS NULL OR l.kind = $2::leaf_kind)
        ORDER BY l.created_at DESC
        LIMIT ${PUBLIC_LIST_LIMIT}`,
      [cityId, kind, voterHash],
    );
  }

  /** The most agreed-with published leaves, each with its city. */
  listTopPublished(limit: number) {
    return this.db.query<FeaturedLeafDto>(
      `SELECT ${LEAF_COLUMNS},
              json_build_object('slug', c.slug, 'name', c.name) AS city
         FROM leaves l
         JOIN cities c ON c.id = l.city_id
        WHERE l.status = 'published'
        ORDER BY l.me_too_count DESC, l.created_at DESC
        LIMIT $1`,
      [limit],
    );
  }

  /** One published leaf with its city, or undefined. */
  findPublished(id: string) {
    return this.db.queryOne<FeaturedLeafDto>(
      `SELECT ${LEAF_COLUMNS},
              json_build_object('slug', c.slug, 'name', c.name) AS city
         FROM leaves l
         JOIN cities c ON c.id = l.city_id
        WHERE l.id = $1
          AND l.status = 'published'`,
      [id],
    );
  }

  async countByAuthorSince(authorHash: string, hours: number): Promise<number> {
    const row = await this.db.queryOne<{ count: number }>(
      `SELECT count(*)::int AS count
         FROM leaves
        WHERE author_hash = $1
          AND created_at > now() - make_interval(hours => $2)`,
      [authorHash, hours],
    );
    return row?.count ?? 0;
  }

  /** Publishes at once (no review first). Returns undefined when the city does not exist. */
  create(leaf: NewLeaf) {
    return this.db.queryOne<{ id: string; status: LeafStatus }>(
      `INSERT INTO leaves (city_id, kind, body, display_name, author_hash, status, reviewed_at)
       SELECT c.id, $2::leaf_kind, $3, $4, $5, 'published', now() FROM cities c WHERE c.slug = $1
       RETURNING id, status`,
      [leaf.citySlug, leaf.kind, leaf.body, leaf.displayName, leaf.authorHash],
    );
  }

  /**
   * Adds or removes one "me too" and updates the counter in a single statement.
   * Returns the new count, or undefined when the leaf is not published.
   */
  async addMeToo(
    leafId: string,
    voterHash: string,
  ): Promise<number | undefined> {
    const row = await this.db.queryOne<{ meTooCount: number }>(
      `WITH added AS (
         INSERT INTO me_too (leaf_id, voter_hash)
         SELECT id, $2 FROM leaves WHERE id = $1 AND status = 'published'
         ON CONFLICT DO NOTHING
         RETURNING leaf_id
       )
       UPDATE leaves
          SET me_too_count = me_too_count + (SELECT count(*) FROM added)
        WHERE id = $1 AND status = 'published'
       RETURNING me_too_count AS "meTooCount"`,
      [leafId, voterHash],
    );
    return row?.meTooCount;
  }

  async removeMeToo(
    leafId: string,
    voterHash: string,
  ): Promise<number | undefined> {
    const row = await this.db.queryOne<{ meTooCount: number }>(
      `WITH removed AS (
         DELETE FROM me_too WHERE leaf_id = $1 AND voter_hash = $2
         RETURNING leaf_id
       )
       UPDATE leaves
          SET me_too_count = GREATEST(me_too_count - (SELECT count(*) FROM removed), 0)
        WHERE id = $1 AND status = 'published'
       RETURNING me_too_count AS "meTooCount"`,
      [leafId, voterHash],
    );
    return row?.meTooCount;
  }

  // ---------- Admin ----------

  private readonly adminSelect = `
    SELECT ${LEAF_COLUMNS},
           l.status,
           l.reviewed_at AS "reviewedAt",
           json_build_object('slug', c.slug, 'name', c.name) AS city
      FROM leaves l
      JOIN cities c ON c.id = l.city_id`;

  listByStatus(status: LeafStatus) {
    return this.db.query<AdminLeafDto>(
      `${this.adminSelect}
        WHERE l.status = $1
        ORDER BY l.created_at ${status === 'pending' ? 'ASC' : 'DESC'}
        LIMIT 500`,
      [status],
    );
  }

  /** How many leaves have each status. A status with no leaves is missing from the rows. */
  countByStatus() {
    return this.db.query<{ status: LeafStatus; count: number }>(
      `SELECT status, count(*)::int AS count FROM leaves GROUP BY status`,
    );
  }

  findForAdmin(id: string) {
    return this.db.queryOne<AdminLeafDto>(
      `${this.adminSelect} WHERE l.id = $1`,
      [id],
    );
  }

  async setStatus(id: string, status: LeafStatus): Promise<void> {
    await this.db.query(
      // Back to 'pending' means "not reviewed yet", so the review time is cleared.
      `UPDATE leaves
          SET status = $2,
              reviewed_at = CASE WHEN $3 THEN NULL ELSE now() END
        WHERE id = $1`,
      [id, status, status === 'pending'],
    );
  }

  async setResolved(id: string, resolved: boolean): Promise<void> {
    await this.db.query(
      `UPDATE leaves
          SET resolved_at = CASE WHEN $2 THEN COALESCE(resolved_at, now()) ELSE NULL END
        WHERE id = $1`,
      [id, resolved],
    );
  }

  async delete(id: string): Promise<boolean> {
    const rows = await this.db.query(
      `DELETE FROM leaves WHERE id = $1 RETURNING id`,
      [id],
    );
    return rows.length > 0;
  }
}
