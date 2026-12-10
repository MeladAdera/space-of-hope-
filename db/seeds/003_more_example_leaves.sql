-- More example leaves, so every city tree has one or two at launch.
-- Shown with the "example" badge, like 002. No «أنا كمان» counts: those come from real visitors.
-- Safe to run many times: a leaf is skipped if the same text already exists in that city.

INSERT INTO leaves (city_id, kind, body, status, is_example, me_too_count, reviewed_at)
SELECT c.id, e.kind::leaf_kind, e.body, 'published', true, 0, now()
FROM (VALUES
  ('damascus',    'wish',   'بتمنّى ترجع الحدائق العامة مفتوحة ونضيفة، وفيها مقاعد ومي للشرب.'),
  ('damascus',    'need',   'ناقصها مواصلات عامة منتظمة بين الأحياء، الواحد بيستنى الباص ساعة.'),
  ('aleppo',      'better', 'رجعت محلات كتير تفتح بالسوق القديم، والحركة عم ترجع شوي شوي.'),
  ('homs',        'better', 'انرصف الشارع الرئيسي بحيّنا، وصار المشي فيه أسهل بكتير.'),
  ('idlib',       'need',   'ناقصها مراكز تدريب مهني للشباب، ليتعلموا صنعة ويلاقوا شغل.'),
  ('idlib',       'wish',   'بتمنّى يصير في مكتبة عامة كبيرة، فيها كتب وإنترنت للطلاب.'),
  ('hasakah',     'need',   'ناقصها مي نضيفة بشكل دائم، الناس عم تشتري المي بالصهاريج.'),
  ('hasakah',     'wish',   'بتمنّى يصير في حديقة كبيرة للعيل، فيها شجر وألعاب للولاد.'),
  ('hama',        'wish',   'بتمنّى يكون في ممشى على ضفة العاصي حوالين النواعير، تتمشى فيه العيل.'),
  ('hama',        'better', 'انفتح مركز صحي جديد بالحي، وصار الواحد يلاقي دكتور قريب.'),
  ('daraa',       'need',   'ناقصها مدارس أكتر، الصفوف مليانة والولاد كتار.'),
  ('daraa',       'wish',   'بتمنّى يرجع سوق المدينة القديم متل ما كان، عامر بالناس.'),
  ('deir-ez-zor', 'wish',   'بتمنّى يرجع الجسر المعلّق، ويصير حوله مكان يقعدوا فيه الناس عالفرات.'),
  ('deir-ez-zor', 'need',   'ناقصها إنارة بالليل بالشوارع الرئيسية.'),
  ('raqqa',       'better', 'رجعت الأسواق تفتح للمسا، والناس عم ترجع تطلع.'),
  ('raqqa',       'need',   'ناقصها حدائق وألعاب للولاد بالأحياء.'),
  ('sweida',      'wish',   'بتمنّى يصير في سوق أسبوعي للمزارعين، يبيعوا فيه تفاحهم وعنبهم مباشرة.'),
  ('sweida',      'need',   'ناقصها طرق مزفّتة للقرى، بالشتا بتصير الطريق صعبة كتير.'),
  ('tartus',      'wish',   'بتمنّى الكورنيش يضل نضيف، ويكون فيه حاويات وحمامات عامة.'),
  ('tartus',      'better', 'انفتح مركز للشباب فيه دورات لغة وكمبيوتر ببلاش.'),
  ('qamishli',    'need',   'ناقصها مستشفى أطفال مجهّز، العيل بتسافر بعيد لتعالج ولادها.'),
  ('qamishli',    'wish',   'بتمنّى يكون في مركز ثقافي يجمع كل أهل المدينة، بكل لغاتهم.'),
  ('quneitra',    'wish',   'بتمنّى ترجع الحياة للمدينة، ويرجع أهلها يعمّروا بيوتهم.'),
  ('quneitra',    'need',   'ناقصها خدمات أساسية: مي وكهربا ومدرسة قريبة.')
) AS e (city_slug, kind, body)
JOIN cities c ON c.slug = e.city_slug
WHERE NOT EXISTS (
  SELECT 1 FROM leaves l WHERE l.city_id = c.id AND l.body = e.body
);
