export type UserRole = "admin" | "hr_manager" | "supervisor" | "employee";

export interface Department {
  id: string;
  code: string;
  name: string;
  icon_name: string;
  is_active: boolean;
}

export interface StaffMember {
  id: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  aadhaar_number: string | null;
  pan_number: string | null;
  date_of_birth: string | null;
  phone: string;
  present_address: string | null;
  department_id: string | null;
  designation: string;
  created_at: string;
  updated_at: string;
  departments?: { id: string; name: string; code: string; icon_name: string } | null;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
