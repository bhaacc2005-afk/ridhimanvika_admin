import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageOperations } from "@/lib/auth";
import { LeavesClient } from "@/components/leaves/LeavesClient";
import type { LeaveRequest } from "@/lib/types";

export default async function LeavesPage() {
  const session = await requireAuth();
  const supabase = await createClient();

  const [{ data: leaves }, { data: employees }] = await Promise.all([
    supabase
      .from("leave_requests")
      .select(
        "*, employees(id, full_name, employee_code, designation, department_id, departments(name))"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("employees")
      .select("id, full_name, employee_code")
      .eq("status", "active")
      .order("full_name"),
  ]);

  return (
    <LeavesClient
      leaveRequests={(leaves || []) as LeaveRequest[]}
      employees={employees || []}
      canReview={canManageOperations(session.profile.role)}
    />
  );
}
