import Link from "next/link";
import {
  Users,
  UserCheck,
  CalendarCheck,
  UserX,
  CalendarClock,
  Building2,
  ArrowRight,
  Plus,
  Activity,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageEmployees, canManageOperations } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { OverviewCharts } from "@/components/dashboard/OverviewCharts";
import { OverviewLeaveActions } from "@/components/dashboard/OverviewLeaveActions";

export default async function DashboardOverviewPage() {
  const session = await requireAuth();
  const supabase = await createClient();
  const todayStr = new Date().toISOString().slice(0, 10);

  // Build 7-day date window
  const last7Days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last7Days.push(d.toISOString().slice(0, 10));
  }

  // Build 6-month window
  const months: Array<{ key: string; label: string }> = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    months.push({ key, label });
  }

  const [
    { data: employees },
    { data: departments },
    { data: attendance7Days },
    { data: pendingLeaves },
    { data: recentActivities },
  ] = await Promise.all([
    supabase
      .from("employees")
      .select("id, employee_code, full_name, designation, status, joining_date, departments(name)")
      .order("created_at", { ascending: false }),
    supabase.from("departments").select("id, name, is_active"),
    supabase
      .from("attendance")
      .select("attendance_date, status")
      .gte("attendance_date", last7Days[0])
      .lte("attendance_date", todayStr),
    supabase
      .from("leave_requests")
      .select("id, leave_type, start_date, end_date, total_days, status, employees(full_name, employee_code, designation)")
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const allEmployees = employees || [];
  const totalEmployees = allEmployees.length;
  const activeEmployees = allEmployees.filter((e) => e.status === "active").length;
  const totalDepartments = (departments || []).filter((d) => d.is_active).length;

  const todayAtt = (attendance7Days || []).filter(
    (a) => a.attendance_date === todayStr
  );
  const presentToday = todayAtt.filter(
    (a) => a.status === "present" || a.status === "late" || a.status === "half_day"
  ).length;
  const absentToday = todayAtt.filter((a) => a.status === "absent").length;
  const pendingLeaveCount = (pendingLeaves || []).length;

  const attendanceSeries = last7Days.map((dateStr) => {
    const dayRows = (attendance7Days || []).filter(
      (r) => r.attendance_date === dateStr
    );
    return {
      label: new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      present: dayRows.filter((r) => r.status === "present").length,
      late: dayRows.filter((r) => r.status === "late" || r.status === "half_day").length,
      absent: dayRows.filter((r) => r.status === "absent").length,
    };
  });

  const joiningSeries = months.map((m) => ({
    label: m.label,
    count: allEmployees.filter((e) => e.joining_date?.startsWith(m.key)).length,
  }));

  const kpis = [
    {
      label: "Total Employees",
      value: totalEmployees,
      icon: Users,
      href: "/dashboard/employees",
      accent: "Registered workforce",
    },
    {
      label: "Active Employees",
      value: activeEmployees,
      icon: UserCheck,
      href: "/dashboard/employees?status=active",
      accent: "Currently active",
    },
    {
      label: "Present Today",
      value: presentToday,
      icon: CalendarCheck,
      href: "/dashboard/attendance",
      accent: `Logged on ${todayStr}`,
    },
    {
      label: "Absent Today",
      value: absentToday,
      icon: UserX,
      href: "/dashboard/attendance",
      accent: "Unplanned / absent",
    },
    {
      label: "Pending Leaves",
      value: pendingLeaveCount,
      icon: CalendarClock,
      href: "/dashboard/leaves",
      accent: "Awaiting decision",
    },
    {
      label: "Total Departments",
      value: totalDepartments,
      icon: Building2,
      href: "/dashboard/departments",
      accent: "Operational divisions",
    },
  ];

  const canAdd = canManageEmployees(session.profile.role);
  const canReview = canManageOperations(session.profile.role);

  return (
    <div className="space-y-6">
      {/* Corporate Welcome Strip */}
      <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-[#B99656]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B99656]">
            M/S Ridhimanvika Enterprises — Operations Command
          </span>
          <h2
            className="text-xl sm:text-2xl font-bold text-[#142B45] mt-1"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Welcome back, {session.profile.full_name}
          </h2>
          <p className="text-xs text-[#6B7280] mt-1">
            Monitor daily attendance, workforce distribution across service divisions, and pending approvals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button href="/dashboard/attendance" variant="secondary" size="sm">
            Mark Attendance
          </Button>
          {canAdd && (
            <Button href="/dashboard/employees/new" variant="gold" size="sm">
              <Plus size={15} className="mr-1.5" />
              Add Employee
            </Button>
          )}
        </div>
      </div>

      {/* 6 KPI Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="group bg-white border border-[#E5E7EB] rounded p-5 shadow-xs hover:border-[#B99656]/60 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                  {kpi.label}
                </span>
                <div className="w-9 h-9 rounded bg-[#142B45]/5 flex items-center justify-center text-[#142B45] group-hover:bg-[#142B45] group-hover:text-white transition-colors shrink-0">
                  <Icon size={17} />
                </div>
              </div>
              <div className="mt-4">
                <p
                  className="text-2xl sm:text-3xl font-extrabold text-[#142B45] tracking-tight"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  {kpi.value}
                </p>
                <p className="text-[11px] text-[#B99656] font-medium mt-1">
                  {kpi.accent}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts Section */}
      <OverviewCharts
        attendanceSeries={attendanceSeries}
        joiningSeries={joiningSeries}
      />

      {/* Bottom Grid: Pending Leave Requests + Recent Activity + Workforce Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Leave Requests */}
        <div className="lg:col-span-6 bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
                Approvals Queue
              </span>
              <h2
                className="text-base font-bold text-[#142B45] mt-0.5"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Pending Leave Requests
              </h2>
            </div>
            <Link
              href="/dashboard/leaves"
              className="text-xs font-semibold text-[#142B45] hover:text-[#B99656] inline-flex items-center gap-1"
            >
              View All <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[#E5E7EB]">
            {!pendingLeaves || pendingLeaves.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#6B7280]">
                No pending leave requests at the moment.
              </p>
            ) : (
              pendingLeaves.map((leave) => {
                const emp = Array.isArray(leave.employees)
                  ? leave.employees[0]
                  : leave.employees;
                return (
                  <div
                    key={leave.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#142B45] truncate">
                        {emp?.full_name || "Employee"}{" "}
                        <span className="text-xs font-normal text-[#6B7280]">
                          ({emp?.employee_code})
                        </span>
                      </p>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        <span className="uppercase font-semibold text-[#B99656]">
                          {leave.leave_type}
                        </span>{" "}
                        • {leave.start_date} to {leave.end_date} ({leave.total_days}{" "}
                        {leave.total_days === 1 ? "day" : "days"})
                      </p>
                    </div>
                    <OverviewLeaveActions
                      leaveId={leave.id}
                      canReview={canReview}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-6 bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
                Audit Trail
              </span>
              <h2
                className="text-base font-bold text-[#142B45] mt-0.5"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Recent Activities
              </h2>
            </div>
            <Activity size={17} className="text-[#142B45]" />
          </div>

          <div className="mt-4 space-y-3">
            {!recentActivities || recentActivities.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#6B7280]">
                Activity logs will appear as your team adds employees, marks attendance, and reviews leaves.
              </p>
            ) : (
              recentActivities.map((log) => (
                <div
                  key={log.id}
                  className="border-l-2 border-[#B99656] pl-3.5 py-1"
                >
                  <p className="text-xs font-semibold text-[#142B45]">
                    {log.summary}
                  </p>
                  <p className="text-[11px] text-[#6B7280] mt-0.5">
                    {log.actor_name} •{" "}
                    {new Date(log.created_at).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Latest Employees Table Snapshot */}
      <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
              Directory Snapshot
            </span>
            <h2
              className="text-base font-bold text-[#142B45] mt-0.5"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Recently Added Personnel
            </h2>
          </div>
          <Link
            href="/dashboard/employees"
            className="text-xs font-semibold text-[#142B45] hover:text-[#B99656] inline-flex items-center gap-1"
          >
            Open Employee Directory <ArrowRight size={13} />
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3 pr-4">Code</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 pl-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {allEmployees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#6B7280]">
                    No employees recorded yet.{" "}
                    {canAdd && (
                      <Link
                        href="/dashboard/employees/new"
                        className="text-[#142B45] font-semibold underline ml-1"
                      >
                        Add your first employee
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                allEmployees.slice(0, 5).map((emp) => {
                  const dept = Array.isArray(emp.departments)
                    ? emp.departments[0]
                    : emp.departments;
                  return (
                    <tr key={emp.id} className="hover:bg-[#F5F6F7]/70">
                      <td className="py-3 pr-4 font-mono text-xs font-bold text-[#142B45]">
                        {emp.employee_code}
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/dashboard/employees/${emp.id}`}
                          className="font-semibold text-[#142B45] hover:text-[#B99656]"
                        >
                          {emp.full_name}
                        </Link>
                        <p className="text-xs text-[#6B7280]">{emp.designation}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#343A40]">
                        {dept?.name || "Unassigned"}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#6B7280]">
                        {emp.joining_date}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <StatusBadge value={emp.status} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
