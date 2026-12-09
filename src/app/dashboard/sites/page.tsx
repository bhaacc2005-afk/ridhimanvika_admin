import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageOperations } from "@/lib/auth";
import { SitesClient } from "@/components/sites/SitesClient";
import type { Department, ProjectSite, SiteAssignment } from "@/lib/types";

export default async function SitesPage() {
  const session = await requireAuth();
  const supabase = await createClient();

  const [
    { data: sites },
    { data: assignments },
    { data: departments },
    { data: employees },
  ] = await Promise.all([
    supabase
      .from("project_sites")
      .select(
        "*, departments(name, code, icon_name), supervisor:employees!project_sites_supervisor_id_fkey(id, full_name, employee_code)"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("site_assignments")
      .select("*, employees(id, full_name, employee_code, designation, phone)")
      .order("created_at", { ascending: false }),
    supabase.from("departments").select("*").eq("is_active", true).order("name"),
    supabase
      .from("employees")
      .select("id, full_name, employee_code")
      .eq("status", "active")
      .order("full_name"),
  ]);

  return (
    <SitesClient
      sites={(sites || []) as ProjectSite[]}
      assignments={(assignments || []) as SiteAssignment[]}
      departments={(departments || []) as Department[]}
      employees={employees || []}
      canManage={canManageOperations(session.profile.role)}
    />
  );
}
