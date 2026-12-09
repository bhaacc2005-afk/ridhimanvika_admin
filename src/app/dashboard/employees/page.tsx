import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageEmployees } from "@/lib/auth";
import { EmployeeDirectoryClient } from "@/components/employees/EmployeeDirectoryClient";
import type { Department, Employee } from "@/lib/types";

interface EmployeesPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function EmployeesPage({ searchParams }: EmployeesPageProps) {
  const session = await requireAuth();
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: employees }, { data: departments }] = await Promise.all([
    supabase
      .from("employees")
      .select("*, departments(id, name, code, icon_name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("departments")
      .select("*")
      .eq("is_active", true)
      .order("name"),
  ]);

  return (
    <EmployeeDirectoryClient
      employees={(employees || []) as Employee[]}
      departments={(departments || []) as Department[]}
      canManage={canManageEmployees(session.profile.role)}
      initialStatusFilter={params.status || "all"}
    />
  );
}
