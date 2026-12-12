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
          "id, first_name, last_name, full_name, aadhaar_number, pan_number, date_of_birth, phone, present_address, department_id, designation, created_at, updated_at, departments(id, name, code, icon_name)"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("departments")
        .select("name")
        .eq("is_active", true)
        .order("name"),
    ]);

  const list = (employees || []) as unknown as StaffMember[];
  const serviceOptions = (departments || []).map((d) => d.name);

  return (
    <StaffDirectoryClient
      staff={list}
      serviceOptions={serviceOptions}
      initialError={employeesError?.message || ""}
    />
  );
}
