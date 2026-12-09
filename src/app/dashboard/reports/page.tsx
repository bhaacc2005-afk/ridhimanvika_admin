import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth";
import { ReportsClient } from "@/components/reports/ReportsClient";
import type {
  AttendanceRecord,
  Department,
  Employee,
  LeaveRequest,
  ProjectSite,
} from "@/lib/types";

export default async function ReportsPage() {
  await requireAuth();
  const supabase = await createClient();

  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - 30);
  const sinceStr = sinceDate.toISOString().slice(0, 10);

  const [
    { data: employees },
    { data: departments },
    { data: attendance },
    { data: leaves },
    { data: sites },
  ] = await Promise.all([
    supabase
      .from("employees")
      .select("*, departments(id, name, code, icon_name)")
      .order("employee_code"),
    supabase.from("departments").select("*").order("name"),
    supabase
      .from("attendance")
      .select("*, employees(id, full_name, employee_code, designation, department_id)")
      .gte("attendance_date", sinceStr)
      .order("attendance_date", { ascending: false }),
    supabase.from("leave_requests").select("*"),
    supabase.from("project_sites").select("*"),
  ]);

  return (
    <ReportsClient
      employees={(employees || []) as Employee[]}
      departments={(departments || []) as Department[]}
      attendance={(attendance || []) as AttendanceRecord[]}
      leaves={(leaves || []) as LeaveRequest[]}
      sites={(sites || []) as ProjectSite[]}
    />
  );
}
