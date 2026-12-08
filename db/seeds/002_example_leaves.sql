-- Example leaves, shown with an "example" badge.
-- Inserted only once: skipped if any example already exists.
-- Delete them from the admin page when real posts arrive.

INSERT INTO leaves (city_id, kind, body, status, is_example, me_too_count, reviewed_at)
SELECT c.id, e.kind::leaf_kind, e.body, 'published', true, e.me_too, now()
FROM (VALUES
  ('latakia', 'wish',   'بتمنّى يكون عالكورنيش ممشى طويل للبسكليتات، وشجر بيضلّل عالقاعدين.', 31),
  ('latakia', 'need',   'ناقصها إنارة بالشوارع الفرعية. بتمنّى نشوفها منوّرة، ويمشي فيها الواحد مرتاح.', 48),
  ('latakia', 'better', 'انفتحت مكتبة صغيرة بحيّنا، وصار الولاد يقعدوا فيها بعد المدرسة.', 19),
  ('latakia', 'wish',   'بتمنّى سينما صغيرة بالمدينة، تعرض أفلام للعيل بالويكند.', 12),
  ('latakia', 'need',   'ناقصها حاويات أكتر بالحارات. بتمنّى نشوف الشوارع نضيفة.', 27),
  ('latakia', 'better', 'صار في مبادرة شبابية بتنضّف الشط كل جمعة.', 23),
  ('latakia', 'need',   'ناقصها مساحات خضرا. بتمنّى ينزرع شجر بكل حي.', 36),
  ('aleppo',  'wish',   'بتمنّى يصير بحلب ممشى عالنهر، تمشي فيه العيل بالمسا.', 22),
  ('homs',    'need',   'ناقصها إنارة بالشوارع الفرعية. بتمنّى نشوفها منوّرة، ويمشي فيها الواحد مرتاح.', 17)
) AS e (city_slug, kind, body, me_too)
JOIN cities c ON c.slug = e.city_slug
WHERE NOT EXISTS (SELECT 1 FROM leaves WHERE is_example);
