-- One-time release step: add the English name to the cities that are already in the database.
-- It changes only the "en" key inside cities.name. It adds no rows, deletes no rows,
-- and does not touch any other column or table. An existing "en" name is kept,
-- so running it twice changes nothing.
-- Run with:  psql "$NEON_URL" -f db/release/add-english-city-names.sql

\set ON_ERROR_STOP on

BEGIN;

UPDATE cities AS c
   SET name = c.name || jsonb_build_object('en', v.en)
  FROM (VALUES
    ('damascus',    'Damascus'),
    ('latakia',     'Latakia'),
    ('idlib',       'Idlib'),
    ('aleppo',      'Aleppo'),
    ('hasakah',     'Al-Hasakah'),
    ('hama',        'Hama'),
    ('homs',        'Homs'),
    ('daraa',       'Daraa'),
    ('deir-ez-zor', 'Deir ez-Zor'),
    ('raqqa',       'Raqqa'),
    ('sweida',      'Sweida'),
    ('tartus',      'Tartus'),
    ('qamishli',    'Qamishli'),
    ('quneitra',    'Quneitra')
  ) AS v (slug, en)
 WHERE c.slug = v.slug
   AND NOT c.name ? 'en';

-- Every city should show both names.
SELECT slug, position, name FROM cities ORDER BY position NULLS LAST, sort_key;

COMMIT;
