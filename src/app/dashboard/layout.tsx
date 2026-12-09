import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell, type NotificationItem } from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuth();
  const supabase = await createClient();

  const [{ data: settings }, { data: pendingLeaves }, { data: recentLogs }] =
    await Promise.all([
      supabase.from("company_settings").select("company_name").limit(1).maybeSingle(),
      supabase
        .from("leave_requests")
        .select("id, leave_type, start_date, employees(full_name)")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(4),
      supabase
        .from("activity_logs")
        .select("id, summary, entity_type, created_at")
        .order("created_at", { ascending: false })
        .limit(4),
    ]);

  const notifications: NotificationItem[] = [
    ...(pendingLeaves || []).map((lv) => {
      const emp = Array.isArray(lv.employees) ? lv.employees[0] : lv.employees;
      return {
        id: `leave-${lv.id}`,
        title: "Pending Leave Approval",
        subtitle: `${emp?.full_name || "Employee"} requested ${lv.leave_type} leave (${lv.start_date})`,
        time: "Requires review",
        href: "/dashboard/leaves",
      };
    }),
    ...(recentLogs || []).map((log) => ({
      id: `log-${log.id}`,
      title: `${log.entity_type} Update`,
      subtitle: log.summary,
      time: new Date(log.created_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      href: "/dashboard",
    })),
  ].slice(0, 6);

  return (
    <DashboardShell
      profile={session.profile}
      companyName={settings?.company_name || "Ridhimanvika Enterprises"}
      notifications={notifications}
    >
      {children}
    </DashboardShell>
  );
}
