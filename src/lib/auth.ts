import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { UserProfile, UserRole } from "@/lib/types";

export interface AuthSession {
  userId: string;
  email: string;
  profile: UserProfile;
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("*, departments(name, code)")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return {
      userId: user.id,
      email: user.email || "",
      profile: {
        id: user.id,
        email: user.email || "",
        full_name:
          (user.user_metadata?.full_name as string) ||
          user.email?.split("@")[0] ||
          "Portal User",
        role: "employee",
        department_id: null,
        employee_id: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };
  }

  return {
    userId: user.id,
    email: user.email || profile.email,
    profile: profile as UserProfile,
  };
}

export async function requireAuth(): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session || !session.profile.is_active) {
    redirect("/login");
  }
  return session;
}

export function canManageEmployees(role: UserRole): boolean {
  return role === "admin" || role === "hr_manager";
}

export function canManageOperations(role: UserRole): boolean {
  return role === "admin" || role === "hr_manager" || role === "supervisor";
}

export function isAdminRole(role: UserRole): boolean {
  return role === "admin";
}

export async function logActivity(params: {
  actorId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
}) {
  try {
    const supabase = await createClient();
    await supabase.from("activity_logs").insert({
      actor_id: params.actorId,
      actor_name: params.actorName,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId || null,
      summary: params.summary,
    });
  } catch {
    // Non-blocking audit log
  }
}
