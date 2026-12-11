-- Seed Ridhimanvika Enterprises operational working fields
INSERT INTO public.departments (code, name, icon_name) VALUES
  ('TRN', 'Transport Services', 'Truck'),
  ('RCR', 'Road Carrier Services', 'Package'),
  ('GTA', 'Goods Transport Agency (GTA)', 'ClipboardList'),
  ('MNP', 'Manpower Supply', 'Users'),
  ('HSK', 'Housekeeping Services', 'Sparkles'),
  ('SEC', 'Security Services', 'Shield'),
  ('ELC', 'Electrical Contract Works', 'Zap'),
  ('CVL', 'Civil Contract Works', 'HardHat'),
  ('MED', 'Medical & Surgical Distribution', 'Stethoscope'),
  ('ADM', 'Administration & Office', 'Building2')
ON CONFLICT (code) DO NOTHING;
