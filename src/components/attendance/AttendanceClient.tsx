"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, CheckCheck, Save, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { upsertAttendanceAction } from "@/app/dashboard/actions";
import type {
  AttendanceRecord,
  AttendanceStatus,
  Department,
  Employee,
  ProjectSite,
} from "@/lib/types";

interface AttendanceClientProps {
  selectedDate: string;
  employees: Employee[];
  departments: Department[];
  sites: ProjectSite[];
  existingRecords: AttendanceRecord[];
  canManage: boolean;
}

interface RowDraft {
  status: AttendanceStatus;
  check_in: string;
  check_out: string;
  overtime_hours: string;
  site_id: string;
  remarks: string;
}

export function AttendanceClient({
  selectedDate,
  employees,
  departments,
  sites,
  existingRecords,
  canManage,
}: AttendanceClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [drafts, setDrafts] = useState<Record<string, RowDraft>>(() => {
    const map: Record<string, RowDraft> = {};
    const recordByEmp = new Map(
      existingRecords.map((r) => [r.employee_id, r])
    );

    employees.forEach((emp) => {
      const rec = recordByEmp.get(emp.id);
      map[emp.id] = {
        status: rec?.status || "present",
        check_in: rec?.check_in?.slice(0, 5) || "09:30",
        check_out: rec?.check_out?.slice(0, 5) || "18:30",
        overtime_hours: String(rec?.overtime_hours ?? 0),
        site_id: rec?.site_id || "",
        remarks: rec?.remarks || "",
      };
    });
    return map;
  });

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      if (deptFilter !== "all" && e.department_id !== deptFilter) return false;
      if (q) {
        const hay = `${e.full_name} ${e.employee_code} ${e.designation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [employees, deptFilter, search]);

  const recordedCount = existingRecords.length;

  const updateRow = (empId: string, patch: Partial<RowDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [empId]: { ...prev[empId], ...patch },
    }));
  };

  const handleMarkAllFiltered = (status: AttendanceStatus) => {
    setDrafts((prev) => {
      const next = { ...prev };
      filteredEmployees.forEach((emp) => {
        next[emp.id] = { ...next[emp.id], status };
      });
      return next;
    });
  };

  const handleSaveAll = async () => {
    if (!canManage || filteredEmployees.length === 0) return;
    setSaving(true);
    setError("");
    setMessage("");

    const entries = filteredEmployees.map((emp) => {
      const d = drafts[emp.id];
      return {
        employee_id: emp.id,
        attendance_date: selectedDate,
        status: d.status,
        check_in: d.status === "absent" || d.status === "on_leave" ? null : d.check_in || null,
        check_out: d.status === "absent" || d.status === "on_leave" ? null : d.check_out || null,
        overtime_hours: Number(d.overtime_hours) || 0,
        site_id: d.site_id || null,
        remarks: d.remarks || null,
      };
    });

    const res = await upsertAttendanceAction({ entries });
    setSaving(false);

    if (res.error) {
      setError(res.error);
    } else {
      setMessage(`Saved attendance for ${entries.length} employee(s) on ${selectedDate}.`);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
              <CalendarCheck size={18} />
            </div>
            <div>
              <h2
                className="text-base font-bold text-[#142B45]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Daily Attendance Register — {selectedDate}
              </h2>
              <p className="text-xs text-[#6B7280]">
                {recordedCount} of {employees.length} active personnel logged for this date.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canManage && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleMarkAllFiltered("present")}
                >
                  <CheckCheck size={14} className="mr-1.5" />
                  Mark All Present
                </Button>
                <Button
                  variant="gold"
                  size="sm"
                  onClick={handleSaveAll}
                  disabled={saving || filteredEmployees.length === 0}
                >
                  <Save size={14} className="mr-1.5" />
                  {saving ? "Saving..." : "Save Attendance"}
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#E5E7EB]">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
              Attendance Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                router.push(`/dashboard/attendance?date=${e.target.value}`);
              }}
              className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-xs text-[#142B45]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
              Department Filter
            </label>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-xs text-[#142B45]"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
              Search Employee
            </label>
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name or employee code..."
                className="w-full pl-8 pr-3 py-2 rounded border border-[#E5E7EB] text-xs text-[#142B45]"
              />
            </div>
          </div>
        </div>

        {message && (
          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded p-2.5 font-medium">
            {message}
          </p>
        )}
        {error && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2.5 font-medium">
            {error}
          </p>
        )}
      </div>

      {/* Attendance Roll-Call Table */}
      <div className="bg-white border border-[#E5E7EB] rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F6F7] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Check In</th>
                <th className="py-3 px-3">Check Out</th>
                <th className="py-3 px-3">OT (hrs)</th>
                <th className="py-3 px-3">Site</th>
                <th className="py-3 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-xs">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#6B7280]">
                    No active employees found. Add employees first to record daily attendance.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const d = drafts[emp.id];
                  const recorded = existingRecords.some(
                    (r) => r.employee_id === emp.id
                  );
                  return (
                    <tr key={emp.id} className="hover:bg-[#F5F6F7]/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#142B45]">
                            {emp.employee_code}
                          </span>
                          {recorded && <StatusBadge value={d.status} />}
                        </div>
                        <p className="font-semibold text-[#142B45] mt-0.5">
                          {emp.full_name}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          {emp.departments?.name || emp.designation}
                        </p>
                      </td>

                      <td className="py-3 px-3">
                        <select
                          disabled={!canManage}
                          value={d.status}
                          onChange={(e) =>
                            updateRow(emp.id, {
                              status: e.target.value as AttendanceStatus,
                            })
                          }
                          className="px-2.5 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45]"
                        >
                          <option value="present">Present</option>
                          <option value="late">Late</option>
                          <option value="half_day">Half Day</option>
                          <option value="absent">Absent</option>
                          <option value="on_leave">On Leave</option>
                        </select>
                      </td>

                      <td className="py-3 px-3">
                        <input
                          type="time"
                          disabled={!canManage || d.status === "absent" || d.status === "on_leave"}
                          value={d.check_in}
                          onChange={(e) =>
                            updateRow(emp.id, { check_in: e.target.value })
                          }
                          className="px-2 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] disabled:bg-gray-100"
                        />
                      </td>

                      <td className="py-3 px-3">
                        <input
                          type="time"
                          disabled={!canManage || d.status === "absent" || d.status === "on_leave"}
                          value={d.check_out}
                          onChange={(e) =>
                            updateRow(emp.id, { check_out: e.target.value })
                          }
                          className="px-2 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] disabled:bg-gray-100"
                        />
                      </td>

                      <td className="py-3 px-3">
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          disabled={!canManage}
                          value={d.overtime_hours}
                          onChange={(e) =>
                            updateRow(emp.id, { overtime_hours: e.target.value })
                          }
                          className="w-16 px-2 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45]"
                        />
                      </td>

                      <td className="py-3 px-3">
                        <select
                          disabled={!canManage}
                          value={d.site_id}
                          onChange={(e) =>
                            updateRow(emp.id, { site_id: e.target.value })
                          }
                          className="max-w-36 px-2 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45]"
                        >
                          <option value="">Head Office</option>
                          {sites.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.site_code}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-4">
                        <input
                          type="text"
                          disabled={!canManage}
                          value={d.remarks}
                          onChange={(e) =>
                            updateRow(emp.id, { remarks: e.target.value })
                          }
                          placeholder="Shift note..."
                          className="w-full min-w-28 px-2.5 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45]"
                        />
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
