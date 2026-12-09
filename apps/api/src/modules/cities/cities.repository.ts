import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service.js';
import type { City } from './city.types.js';

@Injectable()
export class CitiesRepository {
  constructor(private readonly db: DatabaseService) {}

  /** Alphabetical order only. We never rank cities against each other. */
  findAll(): Promise<City[]> {
    return this.db.query<City>(
      'SELECT id, slug, name FROM cities ORDER BY position NULLS LAST, sort_key',
    );
  }

  findBySlug(slug: string): Promise<City | undefined> {
    return this.db.queryOne<City>(
      'SELECT id, slug, name FROM cities WHERE slug = $1',
      [slug],
    );
  }
}
