-- 003_services: free services. Volunteers offer help, people ask for it,
-- and the admin connects a request to a checked volunteer by hand.
-- Contact details here are seen only by the admin.

-- The same keys as frontend/src/features/services/data.ts.
CREATE TYPE service_kind AS ENUM ('health', 'mind', 'learn', 'legal', 'work', 'home', 'language', 'tech');

-- pending: not checked yet. approved: can get requests. paused: busy for now. rejected: not accepted.
CREATE TYPE volunteer_status AS ENUM ('pending', 'approved', 'paused', 'rejected');

-- new: waiting for a volunteer. matched: connected to one. done: the help happened. closed: ended without help.
CREATE TYPE help_request_status AS ENUM ('new', 'matched', 'done', 'closed');

CREATE TABLE volunteers (
  id            uuid             PRIMARY KEY DEFAULT gen_random_uuid(),
  services      service_kind[]   NOT NULL CHECK (cardinality(services) >= 1),
  name          varchar(60)      NOT NULL CHECK (length(btrim(name)) >= 2),
  -- Where they can help in person. NULL when they only help online.
  city_id       integer          REFERENCES cities (id),
  -- Can help from anywhere (calls, messages).
  online        boolean          NOT NULL DEFAULT false,
  -- A phone number (WhatsApp) or an email.
  contact       varchar(100)     NOT NULL,
  -- Their job, years, and anything we can check.
  experience    varchar(400)     NOT NULL CHECK (length(btrim(experience)) >= 10),
  -- How much time they can give, in their words. Optional.
  availability  varchar(100),
  status        volunteer_status NOT NULL DEFAULT 'pending',
  admin_note    varchar(500),
  -- Salted hash of an anonymous device id, for the daily limit. We never store IPs.
  author_hash   text,
  created_at    timestamptz      NOT NULL DEFAULT now(),
  reviewed_at   timestamptz,
  CHECK (city_id IS NOT NULL OR online)
);

CREATE INDEX volunteers_status_created_idx ON volunteers (status, created_at DESC);
CREATE INDEX volunteers_author_created_idx ON volunteers (author_hash, created_at DESC)
  WHERE author_hash IS NOT NULL;

CREATE TABLE help_requests (
  id            uuid                PRIMARY KEY DEFAULT gen_random_uuid(),
  service       service_kind        NOT NULL,
  city_id       integer             NOT NULL REFERENCES cities (id),
  body          varchar(500)        NOT NULL CHECK (length(btrim(body)) >= 20),
  contact       varchar(100)        NOT NULL,
  status        help_request_status NOT NULL DEFAULT 'new',
  -- The volunteer the admin connected. Deleting a volunteer keeps the request (it just loses the link).
  volunteer_id  uuid                REFERENCES volunteers (id) ON DELETE SET NULL,
  admin_note    varchar(500),
  author_hash   text,
  created_at    timestamptz         NOT NULL DEFAULT now(),
  matched_at    timestamptz,
  closed_at     timestamptz,
  CHECK (status <> 'matched' OR volunteer_id IS NOT NULL)
);

CREATE INDEX help_requests_status_created_idx ON help_requests (status, created_at DESC);
CREATE INDEX help_requests_volunteer_idx      ON help_requests (volunteer_id) WHERE volunteer_id IS NOT NULL;
CREATE INDEX help_requests_author_created_idx ON help_requests (author_hash, created_at DESC)
  WHERE author_hash IS NOT NULL;
