-- M/S Ridhimanvika Enterprises - Employee Management System Schema
-- Run this migration in your Supabase SQL Editor or via `supabase db push`

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Company Settings (single-row enterprise configuration)
CREATE TABLE IF NOT EXISTS public.company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL DEFAULT 'Ridhimanvika Enterprises',
  registered_name text NOT NULL DEFAULT 'M/S RIDHIMANVIKA ENTERPRISES',
  address text NOT NULL DEFAULT 'H.No. 7-3-169, Gangamma Nilayam, Thirumala Garden, Bandlaguda, Rajendranagar, Ranga Reddy, Telangana, India',
  phone text NOT NULL DEFAULT '+91 96768 98930',
  email text NOT NULL DEFAULT 'ridhimanvikaenterprises@gmail.com',
  gst_number text DEFAULT '',
  pan_number text DEFAULT '',
  employee_id_prefix text NOT NULL DEFAULT 'RME',
  work_start_time time NOT NULL DEFAULT '09:30:00',
  work_end_time time NOT NULL DEFAULT '18:30:00',
  late_cutoff_minutes integer NOT NULL DEFAULT 15,
  weekly_off_days text[] NOT NULL DEFAULT ARRAY['Sunday'],
  annual_casual_leave integer NOT NULL DEFAULT 12,
  annual_sick_leave integer NOT NULL DEFAULT 8,
  annual_earned_leave integer NOT NULL DEFAULT 15,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Departments (aligned with M/S Ridhimanvika Enterprises service divisions)
CREATE TABLE IF NOT EXISTS public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text UNIQUE NOT NULL,
  icon_name text NOT NULL DEFAULT 'Building2',
  description text,
  head_employee_id uuid,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Employees
CREATE TABLE IF NOT EXISTS public.employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_code text UNIQUE NOT NULL,
  full_name text NOT NULL,
  email text,
  phone text NOT NULL,
  alternate_phone text,
  department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  designation text NOT NULL,
  employment_type text NOT NULL DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'contract', 'daily_wage')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'inactive', 'terminated')),
  joining_date date NOT NULL DEFAULT CURRENT_DATE,
  date_of_birth date,
  gender text CHECK (gender IN ('male', 'female', 'other') OR gender IS NULL),
  blood_group text,
  address text,
  city text DEFAULT 'Hyderabad',
  state text DEFAULT 'Telangana',
  emergency_contact_name text,
  emergency_contact_phone text,
  aadhar_last4 text,
  pan_number text,
  bank_account_last4 text,
  uan_number text,
  esic_number text,
  monthly_salary numeric(12,2) NOT NULL DEFAULT 0,
  reporting_manager_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  notes text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.departments
  DROP CONSTRAINT IF EXISTS departments_head_employee_id_fkey;
ALTER TABLE public.departments
  ADD CONSTRAINT departments_head_employee_id_fkey
  FOREIGN KEY (head_employee_id) REFERENCES public.employees(id) ON DELETE SET NULL;

-- 4. User Profiles & RBAC
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'employee' CHECK (role IN ('admin', 'hr_manager', 'supervisor', 'employee')),
  department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  employee_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Project & Site Assignments
CREATE TABLE IF NOT EXISTS public.project_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_code text UNIQUE NOT NULL,
  name text NOT NULL,
  client_organization text NOT NULL,
  location text NOT NULL,
  department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  supervisor_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'planned', 'on_hold', 'completed')),
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date,
  required_headcount integer NOT NULL DEFAULT 1,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES public.project_sites(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  role_on_site text NOT NULL DEFAULT 'Field Personnel',
  shift text NOT NULL DEFAULT 'Day Shift (09:30 - 18:30)',
  assigned_from date NOT NULL DEFAULT CURRENT_DATE,
  assigned_to date,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Attendance Logs
CREATE TABLE IF NOT EXISTS public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  attendance_date date NOT NULL,
  status text NOT NULL CHECK (status IN ('present', 'absent', 'half_day', 'late', 'on_leave')),
  check_in time,
  check_out time,
  overtime_hours numeric(4,2) NOT NULL DEFAULT 0,
  site_id uuid REFERENCES public.project_sites(id) ON DELETE SET NULL,
  remarks text,
  marked_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (employee_id, attendance_date)
);

-- 7. Leave Requests
CREATE TABLE IF NOT EXISTS public.leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  leave_type text NOT NULL CHECK (leave_type IN ('casual', 'sick', 'earned', 'unpaid')),
  start_date date NOT NULL,
  end_date date NOT NULL,
  total_days integer NOT NULL CHECK (total_days > 0),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_notes text,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Employee Documents
CREATE TABLE IF NOT EXISTS public.employee_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('id_proof', 'joining_letter', 'police_verification', 'medical_fitness', 'skill_certificate', 'contract_agreement', 'other')),
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size bigint,
  mime_type text,
  expiry_date date,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Audit Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_name text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  summary text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_employees_dept ON public.employees(department_id);
CREATE INDEX IF NOT EXISTS idx_employees_status ON public.employees(status);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_emp_date ON public.attendance(employee_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_leaves_status ON public.leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leaves_emp ON public.leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_docs_emp ON public.employee_documents(employee_id);
CREATE INDEX IF NOT EXISTS idx_site_assignments_site ON public.site_assignments(site_id);
CREATE INDEX IF NOT EXISTS idx_activity_created ON public.activity_logs(created_at DESC);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_company_settings_updated ON public.company_settings;
CREATE TRIGGER trg_company_settings_updated BEFORE UPDATE ON public.company_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_departments_updated ON public.departments;
CREATE TRIGGER trg_departments_updated BEFORE UPDATE ON public.departments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_employees_updated ON public.employees;
CREATE TRIGGER trg_employees_updated BEFORE UPDATE ON public.employees FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_user_profiles_updated ON public.user_profiles;
CREATE TRIGGER trg_user_profiles_updated BEFORE UPDATE ON public.user_profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_project_sites_updated ON public.project_sites;
CREATE TRIGGER trg_project_sites_updated BEFORE UPDATE ON public.project_sites FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_attendance_updated ON public.attendance;
CREATE TRIGGER trg_attendance_updated BEFORE UPDATE ON public.attendance FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_leave_requests_updated ON public.leave_requests;
CREATE TRIGGER trg_leave_requests_updated BEFORE UPDATE ON public.leave_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-provision user_profiles on auth.users creation
-- First user registered in the system becomes 'admin' automatically
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_count integer;
  assigned_role text;
BEGIN
  SELECT count(*) INTO user_count FROM public.user_profiles;
  IF user_count = 0 THEN
    assigned_role := 'admin';
  ELSE
    assigned_role := COALESCE(NULLIF(NEW.raw_user_meta_data->>'role', ''), 'employee');
  END IF;

  INSERT INTO public.user_profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1)),
    CASE WHEN assigned_role IN ('admin', 'hr_manager', 'supervisor', 'employee') THEN assigned_role ELSE 'employee' END
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper function for RLS role checks
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_profiles WHERE id = auth.uid() AND is_active = true;
$$;

CREATE OR REPLACE FUNCTION public.is_staff_manager()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT role IN ('admin', 'hr_manager', 'supervisor') FROM public.user_profiles WHERE id = auth.uid() AND is_active = true), false);
$$;

CREATE OR REPLACE FUNCTION public.is_hr_or_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT role IN ('admin', 'hr_manager') FROM public.user_profiles WHERE id = auth.uid() AND is_active = true), false);
$$;

-- Enable Row Level Security
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Authenticated active portal users
CREATE POLICY "Authenticated read company settings" ON public.company_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin update company settings" ON public.company_settings FOR ALL TO authenticated USING (public.current_user_role() = 'admin') WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Authenticated read departments" ON public.departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "HR/Admin manage departments" ON public.departments FOR ALL TO authenticated USING (public.is_hr_or_admin()) WITH CHECK (public.is_hr_or_admin());

CREATE POLICY "Authenticated read employees" ON public.employees FOR SELECT TO authenticated USING (true);
CREATE POLICY "HR/Admin manage employees" ON public.employees FOR ALL TO authenticated USING (public.is_hr_or_admin()) WITH CHECK (public.is_hr_or_admin());

CREATE POLICY "Read own or HR/Admin read all profiles" ON public.user_profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_hr_or_admin());
CREATE POLICY "Admin manage user profiles" ON public.user_profiles FOR ALL TO authenticated USING (public.current_user_role() = 'admin') WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Authenticated read project sites" ON public.project_sites FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers manage project sites" ON public.project_sites FOR ALL TO authenticated USING (public.is_staff_manager()) WITH CHECK (public.is_staff_manager());

CREATE POLICY "Authenticated read site assignments" ON public.site_assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers manage site assignments" ON public.site_assignments FOR ALL TO authenticated USING (public.is_staff_manager()) WITH CHECK (public.is_staff_manager());

CREATE POLICY "Authenticated read attendance" ON public.attendance FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers manage attendance" ON public.attendance FOR ALL TO authenticated USING (public.is_staff_manager()) WITH CHECK (public.is_staff_manager());

CREATE POLICY "Authenticated read leave requests" ON public.leave_requests FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated create leave requests" ON public.leave_requests FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Managers update leave requests" ON public.leave_requests FOR UPDATE TO authenticated USING (public.is_staff_manager()) WITH CHECK (public.is_staff_manager());
CREATE POLICY "HR/Admin delete leave requests" ON public.leave_requests FOR DELETE TO authenticated USING (public.is_hr_or_admin());

CREATE POLICY "Authenticated read employee documents" ON public.employee_documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers manage employee documents" ON public.employee_documents FOR ALL TO authenticated USING (public.is_staff_manager()) WITH CHECK (public.is_staff_manager());

CREATE POLICY "Authenticated read activity logs" ON public.activity_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert activity logs" ON public.activity_logs FOR INSERT TO authenticated WITH CHECK (true);

-- Storage bucket for employee documents (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('employee-documents', 'employee-documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated read employee docs bucket" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'employee-documents');
CREATE POLICY "Managers upload employee docs bucket" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'employee-documents' AND public.is_staff_manager());
CREATE POLICY "Managers delete employee docs bucket" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'employee-documents' AND public.is_staff_manager());
