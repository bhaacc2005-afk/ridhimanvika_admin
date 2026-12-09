"use server";

import { revalidatePath } from "next/cache";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import {
  requireAuth,
  canManageEmployees,
  canManageOperations,
  isAdminRole,
  logActivity,
} from "@/lib/auth";
import { isServiceRoleConfigured } from "@/lib/supabase/config";
import type {
  AttendanceStatus,
  EmploymentType,
  EmployeeStatus,
  LeaveType,
  SiteStatus,
  UserRole,
} from "@/lib/types";

// ============================================================================
// EMPLOYEES CRUD
// ============================================================================

export async function saveEmployeeAction(payload: {
  id?: string;
  employee_code: string;
  full_name: string;
  email: string;
  phone: string;
  alternate_phone: string;
  department_id: string | null;
  designation: string;
  employment_type: EmploymentType;
  status: EmployeeStatus;
  joining_date: string;
  date_of_birth: string | null;
  gender: "male" | "female" | "other" | null;
  blood_group: string;
  address: string;
  city: string;
  state: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  aadhar_last4: string;
  pan_number: string;
  bank_account_last4: string;
  uan_number: string;
  esic_number: string;
  monthly_salary: number;
  reporting_manager_id: string | null;
  notes: string;
}): Promise<{ error?: string; id?: string }> {
  const session = await requireAuth();
  if (!canManageEmployees(session.profile.role)) {
    return { error: "Only Administrators and HR Managers can modify employee records." };
  }

  const supabase = await createClient();

  const record = {
    employee_code: payload.employee_code.trim().toUpperCase(),
    full_name: payload.full_name.trim(),
    email: payload.email.trim() || null,
    phone: payload.phone.trim(),
    alternate_phone: payload.alternate_phone.trim() || null,
    department_id: payload.department_id || null,
    designation: payload.designation.trim(),
    employment_type: payload.employment_type,
    status: payload.status,
    joining_date: payload.joining_date,
    date_of_birth: payload.date_of_birth || null,
    gender: payload.gender || null,
    blood_group: payload.blood_group.trim() || null,
    address: payload.address.trim() || null,
    city: payload.city.trim() || "Hyderabad",
    state: payload.state.trim() || "Telangana",
    emergency_contact_name: payload.emergency_contact_name.trim() || null,
    emergency_contact_phone: payload.emergency_contact_phone.trim() || null,
    aadhar_last4: payload.aadhar_last4.trim() || null,
    pan_number: payload.pan_number.trim().toUpperCase() || null,
    bank_account_last4: payload.bank_account_last4.trim() || null,
    uan_number: payload.uan_number.trim() || null,
    esic_number: payload.esic_number.trim() || null,
    monthly_salary: Number(payload.monthly_salary) || 0,
    reporting_manager_id: payload.reporting_manager_id || null,
    notes: payload.notes.trim() || null,
  };

  if (payload.id) {
    const { error } = await supabase
      .from("employees")
      .update(record)
      .eq("id", payload.id);

    if (error) return { error: error.message };

    await logActivity({
      actorId: session.userId,
      actorName: session.profile.full_name,
      action: "updated",
      entityType: "Employee",
      entityId: payload.id,
      summary: `Updated profile for ${record.full_name} (${record.employee_code})`,
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/employees");
    revalidatePath(`/dashboard/employees/${payload.id}`);
    return { id: payload.id };
  }

  const { data, error } = await supabase
    .from("employees")
    .insert({ ...record, created_by: session.userId })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "created",
    entityType: "Employee",
    entityId: data.id,
    summary: `Added employee ${record.full_name} (${record.employee_code})`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/employees");
  return { id: data.id };
}

export async function deleteEmployeeAction(id: string): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageEmployees(session.profile.role)) {
    return { error: "Only Administrators and HR Managers can delete employee records." };
  }

  const supabase = await createClient();
  const { data: emp } = await supabase
    .from("employees")
    .select("full_name, employee_code")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("employees").delete().eq("id", id);
  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "deleted",
    entityType: "Employee",
    entityId: id,
    summary: `Removed employee ${emp?.full_name || id} (${emp?.employee_code || ""})`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/employees");
  return {};
}

// ============================================================================
// DEPARTMENTS CRUD
// ============================================================================

export async function saveDepartmentAction(payload: {
  id?: string;
  code: string;
  name: string;
  icon_name: string;
  description: string;
  head_employee_id: string | null;
  is_active: boolean;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageEmployees(session.profile.role)) {
    return { error: "Only Administrators and HR Managers can manage departments." };
  }

  const supabase = await createClient();
  const record = {
    code: payload.code.trim().toUpperCase(),
    name: payload.name.trim(),
    icon_name: payload.icon_name || "Building2",
    description: payload.description.trim() || null,
    head_employee_id: payload.head_employee_id || null,
    is_active: payload.is_active,
  };

  if (payload.id) {
    const { error } = await supabase
      .from("departments")
      .update(record)
      .eq("id", payload.id);
    if (error) return { error: error.message };

    await logActivity({
      actorId: session.userId,
      actorName: session.profile.full_name,
      action: "updated",
      entityType: "Department",
      entityId: payload.id,
      summary: `Updated department ${record.name} (${record.code})`,
    });
  } else {
    const { data, error } = await supabase
      .from("departments")
      .insert(record)
      .select("id")
      .single();
    if (error) return { error: error.message };

    await logActivity({
      actorId: session.userId,
      actorName: session.profile.full_name,
      action: "created",
      entityType: "Department",
      entityId: data.id,
      summary: `Created department ${record.name} (${record.code})`,
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/departments");
  return {};
}

export async function deleteDepartmentAction(id: string): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageEmployees(session.profile.role)) {
    return { error: "Insufficient permissions." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("departments").delete().eq("id", id);
  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "deleted",
    entityType: "Department",
    entityId: id,
    summary: `Deleted department`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/departments");
  return {};
}

// ============================================================================
// ATTENDANCE MANAGEMENT
// ============================================================================

export async function upsertAttendanceAction(payload: {
  entries: Array<{
    employee_id: string;
    attendance_date: string;
    status: AttendanceStatus;
    check_in: string | null;
    check_out: string | null;
    overtime_hours: number;
    site_id: string | null;
    remarks: string | null;
  }>;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageOperations(session.profile.role)) {
    return { error: "Only Administrators, HR Managers, or Supervisors can record attendance." };
  }

  const supabase = await createClient();
  const rows = payload.entries.map((entry) => ({
    ...entry,
    check_in: entry.check_in || null,
    check_out: entry.check_out || null,
    overtime_hours: Number(entry.overtime_hours) || 0,
    site_id: entry.site_id || null,
    remarks: entry.remarks?.trim() || null,
    marked_by: session.userId,
  }));

  const { error } = await supabase
    .from("attendance")
    .upsert(rows, { onConflict: "employee_id,attendance_date" });

  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "marked",
    entityType: "Attendance",
    summary: `Updated attendance for ${rows.length} employee(s) on ${rows[0]?.attendance_date || ""}`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/attendance");
  revalidatePath("/dashboard/reports");
  return {};
}

// ============================================================================
// LEAVE MANAGEMENT
// ============================================================================

export async function createLeaveRequestAction(payload: {
  employee_id: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  reason: string;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  const supabase = await createClient();

  const start = new Date(payload.start_date);
  const end = new Date(payload.end_date);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return { error: "End date must be on or after the start date." };
  }

  const total_days =
    Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const { data, error } = await supabase
    .from("leave_requests")
    .insert({
      employee_id: payload.employee_id,
      leave_type: payload.leave_type,
      start_date: payload.start_date,
      end_date: payload.end_date,
      total_days,
      reason: payload.reason.trim(),
      status: "pending",
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "submitted",
    entityType: "Leave",
    entityId: data.id,
    summary: `Submitted ${payload.leave_type} leave request (${total_days} day(s))`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/leaves");
  return {};
}

export async function reviewLeaveRequestAction(payload: {
  id: string;
  status: "approved" | "rejected" | "cancelled";
  reviewer_notes?: string;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageOperations(session.profile.role)) {
    return { error: "Only managers or supervisors can review leave requests." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("leave_requests")
    .update({
      status: payload.status,
      reviewer_notes: payload.reviewer_notes?.trim() || null,
      reviewed_by: session.userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", payload.id);

  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: payload.status,
    entityType: "Leave",
    entityId: payload.id,
    summary: `Marked leave request as ${payload.status}`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/leaves");
  return {};
}

// ============================================================================
// PROJECT & SITE ASSIGNMENTS
// ============================================================================

export async function saveProjectSiteAction(payload: {
  id?: string;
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
  notes: string;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageOperations(session.profile.role)) {
    return { error: "Only managers or supervisors can manage project sites." };
  }

  const supabase = await createClient();
  const record = {
    site_code: payload.site_code.trim().toUpperCase(),
    name: payload.name.trim(),
    client_organization: payload.client_organization.trim(),
    location: payload.location.trim(),
    department_id: payload.department_id || null,
    supervisor_id: payload.supervisor_id || null,
    status: payload.status,
    start_date: payload.start_date,
    end_date: payload.end_date || null,
    required_headcount: Math.max(1, Number(payload.required_headcount) || 1),
    notes: payload.notes.trim() || null,
  };

  if (payload.id) {
    const { error } = await supabase
      .from("project_sites")
      .update(record)
      .eq("id", payload.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("project_sites").insert(record);
    if (error) return { error: error.message };
  }

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: payload.id ? "updated" : "created",
    entityType: "Site",
    summary: `${payload.id ? "Updated" : "Created"} project site ${record.name} (${record.site_code})`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/sites");
  return {};
}

export async function assignEmployeeToSiteAction(payload: {
  site_id: string;
  employee_id: string;
  role_on_site: string;
  shift: string;
  assigned_from: string;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageOperations(session.profile.role)) {
    return { error: "Insufficient permissions." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("site_assignments").insert({
    site_id: payload.site_id,
    employee_id: payload.employee_id,
    role_on_site: payload.role_on_site.trim() || "Field Personnel",
    shift: payload.shift.trim() || "Day Shift (09:30 - 18:30)",
    assigned_from: payload.assigned_from,
    is_active: true,
  });

  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "assigned",
    entityType: "Site Assignment",
    summary: `Assigned employee to project site`,
  });

  revalidatePath("/dashboard/sites");
  revalidatePath(`/dashboard/employees/${payload.employee_id}`);
  return {};
}

export async function endSiteAssignmentAction(assignmentId: string): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageOperations(session.profile.role)) {
    return { error: "Insufficient permissions." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("site_assignments")
    .update({
      is_active: false,
      assigned_to: new Date().toISOString().slice(0, 10),
    })
    .eq("id", assignmentId);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/sites");
  return {};
}

// ============================================================================
// DOCUMENTS
// ============================================================================

export async function deleteDocumentAction(payload: {
  id: string;
  file_path: string;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!canManageOperations(session.profile.role)) {
    return { error: "Insufficient permissions." };
  }

  const supabase = await createClient();
  await supabase.storage.from("employee-documents").remove([payload.file_path]);
  const { error } = await supabase
    .from("employee_documents")
    .delete()
    .eq("id", payload.id);

  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "deleted",
    entityType: "Document",
    entityId: payload.id,
    summary: `Removed employee document`,
  });

  revalidatePath("/dashboard/documents");
  return {};
}

// ============================================================================
// USER MANAGEMENT & COMPANY SETTINGS
// ============================================================================

export async function updateUserProfileRoleAction(payload: {
  id: string;
  role: UserRole;
  is_active: boolean;
  full_name: string;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!isAdminRole(session.profile.role)) {
    return { error: "Only Administrators can modify user roles and access." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("user_profiles")
    .update({
      role: payload.role,
      is_active: payload.is_active,
      full_name: payload.full_name.trim(),
    })
    .eq("id", payload.id);

  if (error) return { error: error.message };

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "updated",
    entityType: "User",
    entityId: payload.id,
    summary: `Updated access for ${payload.full_name} (${payload.role})`,
  });

  revalidatePath("/dashboard/users");
  return {};
}

export async function createPortalUserAction(payload: {
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!isAdminRole(session.profile.role)) {
    return { error: "Only Administrators can create portal user accounts." };
  }

  if (!isServiceRoleConfigured()) {
    return {
      error:
        "SUPABASE_SERVICE_ROLE_KEY is not configured in .env.local. Ask the user to register on /login, then assign their role here.",
    };
  }

  try {
    const adminClient = createAdminClient();
    const { data, error } = await adminClient.auth.admin.createUser({
      email: payload.email.trim(),
      password: payload.password,
      email_confirm: true,
      user_metadata: {
        full_name: payload.full_name.trim(),
        role: payload.role,
      },
    });

    if (error) return { error: error.message };

    if (data.user) {
      await adminClient.from("user_profiles").upsert({
        id: data.user.id,
        email: payload.email.trim(),
        full_name: payload.full_name.trim(),
        role: payload.role,
        is_active: true,
      });
    }

    await logActivity({
      actorId: session.userId,
      actorName: session.profile.full_name,
      action: "created",
      entityType: "User",
      summary: `Created portal account for ${payload.full_name} (${payload.role})`,
    });

    revalidatePath("/dashboard/users");
    return {};
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to create portal user.",
    };
  }
}

export async function saveCompanySettingsAction(payload: {
  id?: string;
  company_name: string;
  registered_name: string;
  address: string;
  phone: string;
  email: string;
  gst_number: string;
  pan_number: string;
  employee_id_prefix: string;
  work_start_time: string;
  work_end_time: string;
  late_cutoff_minutes: number;
  weekly_off_days: string[];
  annual_casual_leave: number;
  annual_sick_leave: number;
  annual_earned_leave: number;
}): Promise<{ error?: string }> {
  const session = await requireAuth();
  if (!isAdminRole(session.profile.role)) {
    return { error: "Only Administrators can update company settings." };
  }

  const supabase = await createClient();
  const record = {
    company_name: payload.company_name.trim(),
    registered_name: payload.registered_name.trim().toUpperCase(),
    address: payload.address.trim(),
    phone: payload.phone.trim(),
    email: payload.email.trim(),
    gst_number: payload.gst_number.trim().toUpperCase(),
    pan_number: payload.pan_number.trim().toUpperCase(),
    employee_id_prefix: payload.employee_id_prefix.trim().toUpperCase() || "RME",
    work_start_time: payload.work_start_time,
    work_end_time: payload.work_end_time,
    late_cutoff_minutes: Number(payload.late_cutoff_minutes) || 15,
    weekly_off_days: payload.weekly_off_days,
    annual_casual_leave: Number(payload.annual_casual_leave) || 12,
    annual_sick_leave: Number(payload.annual_sick_leave) || 8,
    annual_earned_leave: Number(payload.annual_earned_leave) || 15,
  };

  if (payload.id) {
    const { error } = await supabase
      .from("company_settings")
      .update(record)
      .eq("id", payload.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("company_settings").insert(record);
    if (error) return { error: error.message };
  }

  await logActivity({
    actorId: session.userId,
    actorName: session.profile.full_name,
    action: "updated",
    entityType: "Settings",
    summary: `Updated company settings and statutory defaults`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  return {};
}
