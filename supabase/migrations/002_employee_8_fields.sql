-- Run this in Supabase SQL Editor to add the 8 employee fields
-- AND grant required table/schema privileges to authenticated & service_role.

ALTER TABLE public.employees
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text,
  ADD COLUMN IF NOT EXISTS aadhaar_number text,
  ADD COLUMN IF NOT EXISTS pan_number text,
  ADD COLUMN IF NOT EXISTS date_of_birth date,
  ADD COLUMN IF NOT EXISTS present_address text;

ALTER TABLE public.employees
  ALTER COLUMN employee_code DROP NOT NULL,
  ALTER COLUMN full_name DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_employees_name ON public.employees(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_employees_pan ON public.employees(pan_number);
CREATE INDEX IF NOT EXISTS idx_employees_aadhaar ON public.employees(aadhaar_number);

-- Ensure existing auth users have an admin profile
INSERT INTO public.user_profiles (id, email, full_name, role, is_active)
SELECT
  u.id,
  u.email,
  COALESCE(NULLIF(u.raw_user_meta_data->>'full_name', ''), split_part(u.email, '@', 1)),
  'admin',
  true
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_profiles p WHERE p.id = u.id
)
ON CONFLICT (id) DO UPDATE
SET role = 'admin', is_active = true;

-- Grant schema & table privileges (fixes PostgreSQL 42501 permission denied)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.departments TO authenticated, service_role;
GRANT ALL ON TABLE public.employees TO authenticated, service_role;
GRANT ALL ON TABLE public.user_profiles TO authenticated, service_role;

-- Ensure helper function & RLS policies exist
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role = 'admin' AND is_active = true FROM public.user_profiles WHERE id = auth.uid()),
    false
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated, service_role;

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin read departments" ON public.departments;
CREATE POLICY "Admin read departments" ON public.departments FOR SELECT TO authenticated USING (public.is_admin_user());

DROP POLICY IF EXISTS "Admin manage departments" ON public.departments;
CREATE POLICY "Admin manage departments" ON public.departments FOR ALL TO authenticated USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "Admin manage employees" ON public.employees;
CREATE POLICY "Admin manage employees" ON public.employees FOR ALL TO authenticated USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "Admin read own profile" ON public.user_profiles;
CREATE POLICY "Admin read own profile" ON public.user_profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_admin_user());
