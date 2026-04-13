-- Starbucks Mugs Collection Manager Database Initialization

-- Create default series
INSERT INTO series (id, name_cn, name_en, code, sort_order) VALUES 
  (gen_random_uuid(), 'Discovery', 'Discovery', 'DISCOVERY', 1),
  (gen_random_uuid(), 'Discovery 圣诞装饰', 'Discovery Ornaments', 'DISCOVERY_ORNAMENT', 2),
  (gen_random_uuid(), 'Been There', 'Been There', 'BEEN_THERE', 3),
  (gen_random_uuid(), 'Been There 圣诞装饰', 'Been There Ornaments', 'BEEN_THERE_ORNAMENT', 4),
  (gen_random_uuid(), 'You Are Here', 'You Are Here', 'YAH', 5),
  (gen_random_uuid(), 'You Are Here 圣诞装饰', 'You Are Here Ornament', 'YAH_ORNAMENT', 6),
  (gen_random_uuid(), 'Icon', 'Icon', 'ICON', 7),
  (gen_random_uuid(), 'Icon Mini', 'Icon Mini', 'ICON_MINI', 8),
  (gen_random_uuid(), 'Relief', 'Relief', 'RELIEF', 9),
  (gen_random_uuid(), 'Relief Mini', 'Relief Mini', 'RELIEF_MINI', 10)
ON CONFLICT (code) DO NOTHING;

-- Create default continents
INSERT INTO continents (id, name_cn, name_en, code) VALUES 
  (gen_random_uuid(), '亚洲', 'Asia', 'AS'),
  (gen_random_uuid(), '欧洲', 'Europe', 'EU'),
  (gen_random_uuid(), '北美洲', 'North America', 'NA'),
  (gen_random_uuid(), '南美洲', 'South America', 'SA'),
  (gen_random_uuid(), '大洋洲', 'Oceania', 'OC'),
  (gen_random_uuid(), '非洲', 'Africa', 'AF')
ON CONFLICT (code) DO NOTHING;
