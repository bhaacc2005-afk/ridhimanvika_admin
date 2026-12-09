import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageEmployees, isAdminRole } from "@/lib/auth";
import { isServiceRoleConfigured } from "@/lib/supabase/config";
import { UsersClient } from "@/components/users/UsersClient";
import type { UserProfile } from "@/lib/types";

export default async function UsersPage() {
  const session = await requireAuth();
  if (!canManageEmployees(session.profile.role)) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const { data: users } = await supabase
    .from("user_profiles")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <UsersClient
      users={(users || []) as UserProfile[]}
      currentUserId={session.userId}
      isAdmin={isAdminRole(session.profile.role)}
      serviceRoleReady={isServiceRoleConfigured()}
    />
  );
}
