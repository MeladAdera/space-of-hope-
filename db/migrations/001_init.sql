-- 001_init: cities, leaves, and "me too" votes.

CREATE TYPE leaf_kind AS ENUM ('wish', 'need', 'better');
CREATE TYPE leaf_status AS ENUM ('pending', 'published', 'rejected');

-- Cities are listed alphabetically (sort_key), never by activity,
-- so no city looks "first" or "best".
CREATE TABLE cities (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text        NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  -- Translated names: {"ar": "حلب", "en": "Aleppo"}. Arabic is required.
  name        jsonb       NOT NULL CHECK (name ? 'ar'),
  sort_key    text        NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- A leaf is one post about one city.
CREATE TABLE leaves (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id       integer     NOT NULL REFERENCES cities (id),
  kind          leaf_kind   NOT NULL,
  body          varchar(280) NOT NULL CHECK (length(btrim(body)) >= 10),
  display_name  varchar(40),
  status        leaf_status NOT NULL DEFAULT 'pending',
  -- Written by us as a demo; shown with an "example" badge.
  is_example    boolean     NOT NULL DEFAULT false,
  -- Kept in sync with the me_too table, so lists stay fast.
  me_too_count  integer     NOT NULL DEFAULT 0 CHECK (me_too_count >= 0),
  -- Salted hash of an anonymous device id. We never store IPs.
  author_hash   text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  reviewed_at   timestamptz,
  -- Only a "need" can be resolved; it then blooms into a flower.
  resolved_at   timestamptz CHECK (resolved_at IS NULL OR kind = 'need')
);

CREATE INDEX leaves_city_status_created_idx ON leaves (city_id, status, created_at DESC);
CREATE INDEX leaves_status_created_idx      ON leaves (status, created_at DESC);
CREATE INDEX leaves_author_created_idx      ON leaves (author_hash, created_at DESC)
  WHERE author_hash IS NOT NULL;

-- One "me too" per device per leaf.
CREATE TABLE me_too (
  leaf_id     uuid        NOT NULL REFERENCES leaves (id) ON DELETE CASCADE,
  voter_hash  text        NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (leaf_id, voter_hash)
);
