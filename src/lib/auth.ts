import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, isServiceRoleConfigured } from "@/lib/supabase/config";
import type { UserProfile } from "@/lib/types";

export interface AuthSession {
  userId: string;
  email: string;
  profile: UserProfile;
}

export async function getCurrentAdminSession(): Promise<AuthSession | null> {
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
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  // If user was created in Supabase Auth before running the schema trigger,
  // auto-provision the profile via service role when no admin profile exists yet.
  if (!profile && isServiceRoleConfigured()) {
    try {
      const adminClient = createAdminClient();
      const { count } = await adminClient
        .from("user_profiles")
        .select("id", { count: "exact", head: true });

      if ((count || 0) === 0) {
        const { data: created } = await adminClient
          .from("user_profiles")
          .upsert({
            id: user.id,
            email: user.email || "",
            full_name:
              (user.user_metadata?.full_name as string) ||
              user.email?.split("@")[0] ||
              "Administrator",
            role: "admin",
            is_active: true,
          })
          .select("*")
          .single();

        if (created) {
          return {
            userId: user.id,
            email: user.email || created.email,
            profile: created as UserProfile,
          };
        }
      }
    } catch {
      // Ignore fallback provisioning errors
    }
  }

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
          "Administrator",
        role: "admin",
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

export async function requireAdminAuth(): Promise<AuthSession> {
  const session = await getCurrentAdminSession();
  if (!session || !session.profile.is_active || session.profile.role !== "admin") {
    redirect("/login?error=admin_only");
  }
  return session;
}
