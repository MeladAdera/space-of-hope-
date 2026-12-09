-- 002_city_position: a few cities can be pinned to the top of every city list.
-- position 1, 2, 3… comes first, in that order; cities without a position
-- follow alphabetically (sort_key), as before.
ALTER TABLE cities ADD COLUMN position smallint;
