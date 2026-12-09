import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageEmployees } from "@/lib/auth";
import { EmployeeForm } from "@/components/employees/EmployeeForm";
import type { Department } from "@/lib/types";

export default async function NewEmployeePage() {
  const session = await requireAuth();
  if (!canManageEmployees(session.profile.role)) {
    redirect("/dashboard/employees");
  }

  const supabase = await createClient();
  const [{ data: departments }, { data: managers }, { data: settings }, { count }] =
    await Promise.all([
      supabase.from("departments").select("*").eq("is_active", true).order("name"),
      supabase
        .from("employees")
        .select("id, full_name, employee_code")
        .eq("status", "active")
        .order("full_name"),
      supabase.from("company_settings").select("employee_id_prefix").limit(1).maybeSingle(),
      supabase.from("employees").select("id", { count: "exact", head: true }),
    ]);

  const prefix = settings?.employee_id_prefix || "RME";
  const nextNumber = String((count || 0) + 1).padStart(3, "0");

  return (
    <EmployeeForm
      departments={(departments || []) as Department[]}
      managers={managers || []}
      suggestedCode={`${prefix}-${nextNumber}`}
    />
  );
}
