import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageOperations } from "@/lib/auth";
import { DocumentsClient } from "@/components/documents/DocumentsClient";
import type { EmployeeDocument } from "@/lib/types";

export default async function DocumentsPage() {
  const session = await requireAuth();
  const supabase = await createClient();

  const [{ data: documents }, { data: employees }] = await Promise.all([
    supabase
      .from("employee_documents")
      .select("*, employees(id, full_name, employee_code)")
      .order("created_at", { ascending: false }),
    supabase
      .from("employees")
      .select("id, full_name, employee_code")
      .order("full_name"),
  ]);

  return (
    <DocumentsClient
      documents={(documents || []) as EmployeeDocument[]}
      employees={employees || []}
      canManage={canManageOperations(session.profile.role)}
      userId={session.userId}
    />
  );
}
