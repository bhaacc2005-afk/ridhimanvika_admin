import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageOperations } from "@/lib/auth";
import { AttendanceClient } from "@/components/attendance/AttendanceClient";
import type {
  AttendanceRecord,
  Department,
  Employee,
  ProjectSite,
} from "@/lib/types";

interface AttendancePageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function AttendancePage({
  searchParams,
}: AttendancePageProps) {
  const session = await requireAuth();
  const params = await searchParams;
  const selectedDate = params.date || new Date().toISOString().slice(0, 10);

  const supabase = await createClient();

  const [
    { data: employees },
    { data: departments },
    { data: sites },
    { data: records },
  ] = await Promise.all([
    supabase
      .from("employees")
      .select("*, departments(id, name, code, icon_name)")
      .in("status", ["active", "on_leave"])
      .order("employee_code"),
    supabase.from("departments").select("*").eq("is_active", true).order("name"),
    supabase
      .from("project_sites")
      .select("*")
      .eq("status", "active")
      .order("name"),
    supabase
      .from("attendance")
      .select("*")
      .eq("attendance_date", selectedDate),
  ]);

  return (
    <AttendanceClient
      key={selectedDate}
      selectedDate={selectedDate}
      employees={(employees || []) as Employee[]}
      departments={(departments || []) as Department[]}
      sites={(sites || []) as ProjectSite[]}
      existingRecords={(records || []) as AttendanceRecord[]}
      canManage={canManageOperations(session.profile.role)}
    />
  );
}
