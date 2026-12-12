import { createClient } from "@/lib/supabase/server";
import { requireAdminAuth } from "@/lib/auth";
import { StaffDirectoryClient } from "@/components/dashboard/StaffDirectoryClient";
import type { StaffMember } from "@/lib/types";

export default async function DashboardPage() {
  await requireAdminAuth();
  const supabase = await createClient();

  const [{ data: employees, error: employeesError }, { data: departments }] =
    await Promise.all([
      supabase
        .from("employees")
        .select(
          "id, first_name, last_name, full_name, aadhaar_number, pan_number, date_of_birth, phone, present_address, department_id, designation, created_at, updated_at"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("departments")
        .select("id, name, code, icon_name")
        .eq("is_active", true)
        .order("name"),
    ]);

  const deptById = new Map((departments || []).map((d) => [d.id, d]));
  const list = ((employees || []) as unknown as StaffMember[]).map((emp) => ({
    ...emp,
    departments: emp.department_id ? deptById.get(emp.department_id) || null : null,
  }));
  const serviceOptions = (departments || []).map((d) => d.name);

  return (
    <StaffDirectoryClient
      staff={list}
      serviceOptions={serviceOptions}
      initialError={employeesError?.message || ""}
    />
  );
}
