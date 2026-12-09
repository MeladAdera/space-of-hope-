-- Cities. Safe to run many times.
-- position: the cities pinned to the top of every list, in this order (1 = first).
--   Cities with no position (NULL) follow, alphabetically.
-- sort_key is the name without the Arabic "ال", so that alphabetical order is truly alphabetical.

INSERT INTO cities (slug, name, sort_key, position) VALUES
  ('damascus',    '{"ar": "دمشق"}',      'دمشق',      1),
  ('latakia',     '{"ar": "اللاذقية"}',  'لاذقية',    2),
  ('idlib',       '{"ar": "إدلب"}',      'إدلب',      3),
  ('aleppo',      '{"ar": "حلب"}',       'حلب',       4),
  ('hasakah',     '{"ar": "الحسكة"}',    'حسكة',      NULL),
  ('hama',        '{"ar": "حماة"}',      'حماة',      NULL),
  ('homs',        '{"ar": "حمص"}',       'حمص',       NULL),
  ('daraa',       '{"ar": "درعا"}',      'درعا',      NULL),
  ('deir-ez-zor', '{"ar": "دير الزور"}', 'دير الزور', NULL),
  ('raqqa',       '{"ar": "الرقة"}',     'رقة',       NULL),
  ('sweida',      '{"ar": "السويداء"}',  'سويداء',    NULL),
  ('tartus',      '{"ar": "طرطوس"}',     'طرطوس',     NULL),
  ('qamishli',    '{"ar": "القامشلي"}',  'قامشلي',    NULL),
  ('quneitra',    '{"ar": "القنيطرة"}',  'قنيطرة',    NULL)
ON CONFLICT (slug) DO UPDATE
  SET name = EXCLUDED.name, sort_key = EXCLUDED.sort_key, position = EXCLUDED.position;
