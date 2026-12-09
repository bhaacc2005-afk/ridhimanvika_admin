-- Seed default company settings & Ridhimanvika operational departments
INSERT INTO public.company_settings (
  company_name,
  registered_name,
  address,
  phone,
  email,
  employee_id_prefix
)
SELECT
  'Ridhimanvika Enterprises',
  'M/S RIDHIMANVIKA ENTERPRISES',
  'H.No. 7-3-169, Gangamma Nilayam, Thirumala Garden, Bandlaguda, Rajendranagar, Ranga Reddy, Telangana, India',
  '+91 96768 98930',
  'ridhimanvikaenterprises@gmail.com',
  'RME'
WHERE NOT EXISTS (SELECT 1 FROM public.company_settings);

INSERT INTO public.departments (code, name, icon_name, description) VALUES
  ('TRN', 'Transport Services', 'Truck', 'Commercial and institutional fleet transport, dispatch coordination, and daily logistics support.'),
  ('RCR', 'Road Carrier Services', 'Package', 'Long-haul commercial road carrier freight services and scheduled highway haulage.'),
  ('GTA', 'Goods Transport Agency (GTA)', 'ClipboardList', 'Verified consignment booking, freight documentation, and goods transit logistics.'),
  ('MNP', 'Manpower Supply', 'Users', 'Skilled, semi-skilled, industrial, and technical workforce mobilization across sites.'),
  ('HSK', 'Housekeeping Services', 'Sparkles', 'Corporate office cleaning, institutional sanitation, and facility upkeep personnel.'),
  ('SEC', 'Security Services', 'Shield', 'Uniformed gate security personnel, perimeter patrol, and premises access control.'),
  ('ELC', 'Electrical Contract Works', 'Zap', 'Industrial switchboards, distribution panels, wiring, and electrical maintenance contracts.'),
  ('CVL', 'Civil Contract Works', 'HardHat', 'Structural concrete works, civil construction, and infrastructure contracting.'),
  ('MED', 'Medical & Surgical Distribution', 'Stethoscope', 'Institutional medical supplies, surgical consumables, and ambulance fleet support.'),
  ('ADM', 'Administration & HR', 'Building2', 'Corporate administration, finance, statutory compliance, and human resources.')
ON CONFLICT (code) DO NOTHING;
