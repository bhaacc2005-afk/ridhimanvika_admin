import { createClient } from "@/lib/supabase/server";
import { requireAdminAuth } from "@/lib/auth";
import { StaffDirectoryClient } from "@/components/dashboard/StaffDirectoryClient";
import type { StaffMember } from "@/lib/types";

export default async function DashboardPage() {
  await requireAdminAuth();
  const supabase = await createClient();

  const [{ data: employees }, { data: departments }] = await Promise.all([
    supabase
      .from("employees")
      .select(
        "id, employee_code, full_name, phone, department_id, designation, created_at, updated_at, departments(id, name, code, icon_name)"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("departments")
      .select("name")
      .eq("is_active", true)
      .order("name"),
  ]);

  const list = (employees || []) as unknown as StaffMember[];
  const suggestedCode = `RME-${String(list.length + 1).padStart(3, "0")}`;
  const fieldOptions = (departments || []).map((d) => d.name);

  return (
    <StaffDirectoryClient
      staff={list}
      fieldOptions={fieldOptions}
      suggestedCode={suggestedCode}
    />
  );
}
