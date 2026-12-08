-- Cities. Safe to run many times.
-- sort_key is the name without the Arabic "ال", so the order is truly alphabetical.

INSERT INTO cities (slug, name, sort_key) VALUES
  ('idlib',       '{"ar": "إدلب"}',      'إدلب'),
  ('hasakah',     '{"ar": "الحسكة"}',    'حسكة'),
  ('aleppo',      '{"ar": "حلب"}',       'حلب'),
  ('hama',        '{"ar": "حماة"}',      'حماة'),
  ('homs',        '{"ar": "حمص"}',       'حمص'),
  ('daraa',       '{"ar": "درعا"}',      'درعا'),
  ('damascus',    '{"ar": "دمشق"}',      'دمشق'),
  ('deir-ez-zor', '{"ar": "دير الزور"}', 'دير الزور'),
  ('raqqa',       '{"ar": "الرقة"}',     'رقة'),
  ('sweida',      '{"ar": "السويداء"}',  'سويداء'),
  ('tartus',      '{"ar": "طرطوس"}',     'طرطوس'),
  ('qamishli',    '{"ar": "القامشلي"}',  'قامشلي'),
  ('quneitra',    '{"ar": "القنيطرة"}',  'قنيطرة'),
  ('latakia',     '{"ar": "اللاذقية"}',  'لاذقية')
ON CONFLICT (slug) DO UPDATE
  SET name = EXCLUDED.name, sort_key = EXCLUDED.sort_key;
