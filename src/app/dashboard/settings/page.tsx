import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageEmployees, isAdminRole } from "@/lib/auth";
import { SettingsClient } from "@/components/settings/SettingsClient";
import type { CompanySettings } from "@/lib/types";

export default async function SettingsPage() {
  const session = await requireAuth();
  if (!canManageEmployees(session.profile.role)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("company_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  return (
    <SettingsClient
      settings={(settings as CompanySettings | null) || null}
      isAdmin={isAdminRole(session.profile.role)}
    />
  );
}
