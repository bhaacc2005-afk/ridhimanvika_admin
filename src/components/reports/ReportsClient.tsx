"use client";

import { BarChart3, Download, Users, CalendarCheck, MapPin, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type {
  AttendanceRecord,
  Department,
  Employee,
  LeaveRequest,
  ProjectSite,
} from "@/lib/types";

interface ReportsClientProps {
  employees: Employee[];
  departments: Department[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  sites: ProjectSite[];
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (val: string | number) => {
    const str = String(val ?? "");
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ReportsClient({
  employees,
  departments,
  attendance,
  leaves,
  sites,
}: ReportsClientProps) {
  const deptStats = departments.map((d) => {
    const deptEmps = employees.filter((e) => e.department_id === d.id);
    const activeCount = deptEmps.filter((e) => e.status === "active").length;
    const payrollSum = deptEmps.reduce(
      (sum, e) => sum + Number(e.monthly_salary || 0),
      0
    );
    return {
      name: d.name,
      code: d.code,
      total: deptEmps.length,
      active: activeCount,
      payroll: payrollSum,
    };
  });

  const maxDeptCount = Math.max(1, ...deptStats.map((d) => d.total));

  const attSummary = {
    present: attendance.filter((a) => a.status === "present").length,
    late: attendance.filter((a) => a.status === "late").length,
    half_day: attendance.filter((a) => a.status === "half_day").length,
    absent: attendance.filter((a) => a.status === "absent").length,
    on_leave: attendance.filter((a) => a.status === "on_leave").length,
  };

  const leaveSummary = {
    pending: leaves.filter((l) => l.status === "pending").length,
    approved: leaves.filter((l) => l.status === "approved").length,
    rejected: leaves.filter((l) => l.status === "rejected").length,
    totalDaysApproved: leaves
      .filter((l) => l.status === "approved")
      .reduce((sum, l) => sum + Number(l.total_days || 0), 0),
  };

  const exportEmployees = () => {
    downloadCsv(
      "ridhimanvika-employees.csv",
      ["Code", "Full Name", "Designation", "Department", "Type", "Status", "Phone", "Joining Date", "Monthly Rate"],
      employees.map((e) => [
        e.employee_code,
        e.full_name,
        e.designation,
        e.departments?.name || "Unassigned",
        e.employment_type,
        e.status,
        e.phone,
        e.joining_date,
        e.monthly_salary,
      ])
    );
  };

  const exportAttendance = () => {
    downloadCsv(
      "ridhimanvika-attendance.csv",
      ["Date", "Employee Code", "Employee Name", "Status", "Check In", "Check Out", "OT Hours"],
      attendance.map((a) => [
        a.attendance_date,
        a.employees?.employee_code || "",
        a.employees?.full_name || "",
        a.status,
        a.check_in || "",
        a.check_out || "",
        a.overtime_hours,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
            <BarChart3 size={18} />
          </div>
          <div>
            <h2
              className="text-base font-bold text-[#142B45]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Workforce Reports &amp; Operational Analytics
            </h2>
            <p className="text-xs text-[#6B7280]">
              Live division distribution, attendance compliance, leave metrics, and CSV exports.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={exportEmployees}>
            <Download size={14} className="mr-1.5" />
            Export Employees CSV
          </Button>
          <Button variant="primary" size="sm" onClick={exportAttendance}>
            <Download size={14} className="mr-1.5" />
            Export Attendance CSV
          </Button>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            <span>Active Workforce</span>
            <Users size={16} className="text-[#142B45]" />
          </div>
          <p className="text-2xl font-extrabold text-[#142B45] mt-3" style={{ fontFamily: "var(--font-heading)" }}>
            {employees.filter((e) => e.status === "active").length} / {employees.length}
          </p>
          <p className="text-[11px] text-[#B99656] mt-1 font-medium">
            Monthly payroll base: ₹
            {employees
              .filter((e) => e.status === "active")
              .reduce((s, e) => s + Number(e.monthly_salary || 0), 0)
              .toLocaleString("en-IN")}
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            <span>30-Day Attendance Logs</span>
            <CalendarCheck size={16} className="text-[#142B45]" />
          </div>
          <p className="text-2xl font-extrabold text-[#142B45] mt-3" style={{ fontFamily: "var(--font-heading)" }}>
            {attendance.length}
          </p>
          <p className="text-[11px] text-[#6B7280] mt-1">
            {attSummary.present} present • {attSummary.late + attSummary.half_day} late/half • {attSummary.absent} absent
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            <span>Leave Utilization</span>
            <CalendarClock size={16} className="text-[#142B45]" />
          </div>
          <p className="text-2xl font-extrabold text-[#142B45] mt-3" style={{ fontFamily: "var(--font-heading)" }}>
            {leaveSummary.totalDaysApproved} days
          </p>
          <p className="text-[11px] text-[#6B7280] mt-1">
            {leaveSummary.approved} approved • {leaveSummary.pending} pending • {leaveSummary.rejected} rejected
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            <span>Active Client Sites</span>
            <MapPin size={16} className="text-[#142B45]" />
          </div>
          <p className="text-2xl font-extrabold text-[#142B45] mt-3" style={{ fontFamily: "var(--font-heading)" }}>
            {sites.filter((s) => s.status === "active").length} / {sites.length}
          </p>
          <p className="text-[11px] text-[#6B7280] mt-1">
            Total required headcount:{" "}
            {sites
              .filter((s) => s.status === "active")
              .reduce((sum, s) => sum + Number(s.required_headcount || 0), 0)}
          </p>
        </div>
      </div>

      {/* Headcount & Payroll by Department */}
      <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
        <div className="pb-4 border-b border-[#E5E7EB]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
            Division Breakdown
          </span>
          <h3
            className="text-base font-bold text-[#142B45] mt-0.5"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Headcount &amp; Payroll Allocation by Department
          </h3>
        </div>

        <div className="mt-5 space-y-4">
          {deptStats.map((d) => {
            const pct = Math.round((d.total / maxDeptCount) * 100);
            return (
              <div key={d.code} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#142B45]">
                    <span className="font-mono text-[#B99656] mr-1.5">
                      {d.code}
                    </span>
                    {d.name}
                  </span>
                  <span className="text-[#6B7280]">
                    <strong className="text-[#142B45]">{d.total}</strong> staff ({d.active} active) • ₹
                    {d.payroll.toLocaleString("en-IN")}/mo
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-[#F5F6F7] border border-[#E5E7EB] overflow-hidden">
                  <div
                    style={{ width: `${d.total > 0 ? Math.max(6, pct) : 0}%` }}
                    className="h-full bg-[#142B45] border-r-2 border-[#B99656]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
