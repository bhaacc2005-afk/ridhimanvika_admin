import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageEmployees } from "@/lib/auth";
import { EmployeeForm } from "@/components/employees/EmployeeForm";
import type { Department, Employee } from "@/lib/types";

interface EditEmployeePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditEmployeePage({ params }: EditEmployeePageProps) {
  const session = await requireAuth();
  if (!canManageEmployees(session.profile.role)) {
    redirect("/dashboard/employees");
  }

  const { id } = await params;
  const supabase = await createClient();

  const [{ data: employee }, { data: departments }, { data: managers }] =
    await Promise.all([
      supabase.from("employees").select("*").eq("id", id).single(),
      supabase.from("departments").select("*").eq("is_active", true).order("name"),
      supabase
        .from("employees")
        .select("id, full_name, employee_code")
        .eq("status", "active")
        .order("full_name"),
    ]);

  if (!employee) notFound();

  return (
    <EmployeeForm
      departments={(departments || []) as Department[]}
      managers={managers || []}
      suggestedCode={employee.employee_code}
      initialEmployee={employee as Employee}
    />
  );
}
