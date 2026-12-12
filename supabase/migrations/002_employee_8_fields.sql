-- Run this migration in Supabase SQL Editor if you already ran 001_init_schema.sql earlier.
-- Adds the 8 required employee detail fields cleanly.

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
