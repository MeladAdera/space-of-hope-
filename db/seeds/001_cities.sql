-- Cities. Safe to run many times.
-- position: the cities pinned to the top of every list, in this order (1 = first).
--   Cities with no position (NULL) follow, alphabetically.
-- sort_key is the name without the Arabic "ال", so that alphabetical order is truly alphabetical.

INSERT INTO cities (slug, name, sort_key, position) VALUES
  ('damascus',    '{"ar": "دمشق", "en": "Damascus"}',      'دمشق',      1),
  ('latakia',     '{"ar": "اللاذقية", "en": "Latakia"}',  'لاذقية',    2),
  ('idlib',       '{"ar": "إدلب", "en": "Idlib"}',      'إدلب',      3),
  ('aleppo',      '{"ar": "حلب", "en": "Aleppo"}',       'حلب',       4),
  ('hasakah',     '{"ar": "الحسكة", "en": "Al-Hasakah"}',    'حسكة',      NULL),
  ('hama',        '{"ar": "حماة", "en": "Hama"}',      'حماة',      NULL),
  ('homs',        '{"ar": "حمص", "en": "Homs"}',       'حمص',       NULL),
  ('daraa',       '{"ar": "درعا", "en": "Daraa"}',      'درعا',      NULL),
  ('deir-ez-zor', '{"ar": "دير الزور", "en": "Deir ez-Zor"}', 'دير الزور', NULL),
  ('raqqa',       '{"ar": "الرقة", "en": "Raqqa"}',     'رقة',       NULL),
  ('sweida',      '{"ar": "السويداء", "en": "Sweida"}',  'سويداء',    NULL),
  ('tartus',      '{"ar": "طرطوس", "en": "Tartus"}',     'طرطوس',     NULL),
  ('qamishli',    '{"ar": "القامشلي", "en": "Qamishli"}',  'قامشلي',    NULL),
  ('quneitra',    '{"ar": "القنيطرة", "en": "Quneitra"}',  'قنيطرة',    NULL)
ON CONFLICT (slug) DO UPDATE
  SET name = EXCLUDED.name, sort_key = EXCLUDED.sort_key, position = EXCLUDED.position;
