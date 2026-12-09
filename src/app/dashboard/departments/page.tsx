import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageEmployees } from "@/lib/auth";
import { DepartmentsClient } from "@/components/departments/DepartmentsClient";
import type { Department } from "@/lib/types";

export default async function DepartmentsPage() {
  const session = await requireAuth();
  const supabase = await createClient();

  const [{ data: departments }, { data: employees }] = await Promise.all([
    supabase.from("departments").select("*").order("name"),
    supabase
      .from("employees")
      .select("id, full_name, employee_code, department_id")
      .order("full_name"),
  ]);

  const counts: Record<string, number> = {};
  (employees || []).forEach((emp) => {
    if (emp.department_id) {
      counts[emp.department_id] = (counts[emp.department_id] || 0) + 1;
    }
  });

  return (
    <DepartmentsClient
      departments={(departments || []) as Department[]}
      employeeCounts={counts}
      employees={(employees || []).map((e) => ({
        id: e.id,
        full_name: e.full_name,
        employee_code: e.employee_code,
      }))}
      canManage={canManageEmployees(session.profile.role)}
    />
  );
}
