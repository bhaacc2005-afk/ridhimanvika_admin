export type UserRole = "admin" | "hr_manager" | "supervisor" | "employee";

export type EmploymentType = "full_time" | "contract" | "daily_wage";
export type EmployeeStatus = "active" | "on_leave" | "inactive" | "terminated";
export type AttendanceStatus = "present" | "absent" | "half_day" | "late" | "on_leave";
export type LeaveType = "casual" | "sick" | "earned" | "unpaid";
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";
export type SiteStatus = "active" | "planned" | "on_hold" | "completed";
export type DocumentCategory =
  | "id_proof"
  | "joining_letter"
  | "police_verification"
  | "medical_fitness"
  | "skill_certificate"
  | "contract_agreement"
  | "other";

export interface CompanySettings {
  id: string;
  company_name: string;
  registered_name: string;
  address: string;
  phone: string;
  email: string;
  gst_number: string | null;
  pan_number: string | null;
  employee_id_prefix: string;
  work_start_time: string;
  work_end_time: string;
  late_cutoff_minutes: number;
  weekly_off_days: string[];
  annual_casual_leave: number;
  annual_sick_leave: number;
  annual_earned_leave: number;
  updated_at: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  icon_name: string;
  description: string | null;
  head_employee_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Employee {
  id: string;
  employee_code: string;
  full_name: string;
  email: string | null;
  phone: string;
  alternate_phone: string | null;
  department_id: string | null;
  designation: string;
  employment_type: EmploymentType;
  status: EmployeeStatus;
  joining_date: string;
  date_of_birth: string | null;
  gender: "male" | "female" | "other" | null;
  blood_group: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  aadhar_last4: string | null;
  pan_number: string | null;
  bank_account_last4: string | null;
  uan_number: string | null;
  esic_number: string | null;
  monthly_salary: number;
  reporting_manager_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  departments?: { id: string; name: string; code: string; icon_name: string } | null;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  department_id: string | null;
  employee_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  departments?: { name: string; code: string } | null;
}

export interface ProjectSite {
  id: string;
  site_code: string;
  name: string;
  client_organization: string;
  location: string;
  department_id: string | null;
  supervisor_id: string | null;
  status: SiteStatus;
  start_date: string;
  end_date: string | null;
  required_headcount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  departments?: { name: string; code: string; icon_name: string } | null;
  supervisor?: { id: string; full_name: string; employee_code: string } | null;
}

export interface SiteAssignment {
  id: string;
  site_id: string;
  employee_id: string;
  role_on_site: string;
  shift: string;
  assigned_from: string;
  assigned_to: string | null;
  is_active: boolean;
  created_at: string;
  employees?: { id: string; full_name: string; employee_code: string; designation: string; phone: string } | null;
  project_sites?: { id: string; name: string; site_code: string; client_organization: string; location: string } | null;
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  attendance_date: string;
  status: AttendanceStatus;
  check_in: string | null;
  check_out: string | null;
  overtime_hours: number;
  site_id: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
  employees?: { id: string; full_name: string; employee_code: string; designation: string; department_id: string | null } | null;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  total_days: number;
  reason: string;
  status: LeaveStatus;
  reviewed_by: string | null;
  reviewer_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  employees?: {
    id: string;
    full_name: string;
    employee_code: string;
    designation: string;
    department_id: string | null;
    departments?: { name: string } | null;
  } | null;
}

export interface EmployeeDocument {
  id: string;
  employee_id: string;
  title: string;
  category: DocumentCategory;
  file_name: string;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  expiry_date: string | null;
  created_at: string;
  employees?: { id: string; full_name: string; employee_code: string } | null;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  created_at: string;
}
