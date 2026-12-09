"use client";

import { useState, useMemo, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Check, X, CalendarClock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  createLeaveRequestAction,
  reviewLeaveRequestAction,
} from "@/app/dashboard/actions";
import type { LeaveRequest, LeaveType } from "@/lib/types";

interface LeavesClientProps {
  leaveRequests: LeaveRequest[];
  employees: Array<{ id: string; full_name: string; employee_code: string }>;
  canReview: boolean;
}

export function LeavesClient({
  leaveRequests,
  employees,
  canReview,
}: LeavesClientProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    employee_id: employees[0]?.id || "",
    leave_type: "casual" as LeaveType,
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date().toISOString().slice(0, 10),
    reason: "",
  });

  const filtered = useMemo(() => {
    if (statusFilter === "all") return leaveRequests;
    return leaveRequests.filter((l) => l.status === statusFilter);
  }, [leaveRequests, statusFilter]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.employee_id || !form.reason.trim()) {
      setError("Please select an employee and provide a reason.");
      return;
    }

    setBusy(true);
    const res = await createLeaveRequestAction(form);
    setBusy(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setModalOpen(false);
    setForm((f) => ({ ...f, reason: "" }));
    router.refresh();
  };

  const handleReview = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    setBusy(true);
    await reviewLeaveRequestAction({ id, status });
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
            <CalendarClock size={18} />
          </div>
          <div>
            <h2
              className="text-base font-bold text-[#142B45]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Leave Requests &amp; Approvals ({filtered.length})
            </h2>
            <p className="text-xs text-[#6B7280]">
              Submit and review casual, sick, earned, and unpaid leave applications.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45]"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <Button
            variant="gold"
            size="sm"
            onClick={() => {
              setError("");
              setModalOpen(true);
            }}
            disabled={employees.length === 0}
          >
            <Plus size={15} className="mr-1.5" />
            Apply Leave
          </Button>
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F6F7] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-4">Employee</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Duration</th>
                <th className="py-3.5 px-4">Reason</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[#6B7280]">
                    No leave requests found for this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((leave) => (
                  <tr key={leave.id} className="hover:bg-[#F5F6F7]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#142B45]">
                        {leave.employees?.full_name || "Employee"}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {leave.employees?.employee_code} •{" "}
                        {leave.employees?.departments?.name || leave.employees?.designation}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold uppercase text-[#B99656]">
                      {leave.leave_type}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#343A40]">
                      <p className="font-medium">
                        {leave.start_date} → {leave.end_date}
                      </p>
                      <p className="text-[#6B7280]">
                        {leave.total_days} {leave.total_days === 1 ? "day" : "days"}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6B7280] max-w-xs">
                      {leave.reason}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge value={leave.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {canReview && leave.status === "pending" ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleReview(leave.id, "approved")}
                            className="px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check size={13} />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleReview(leave.id, "rejected")}
                            className="px-2.5 py-1 rounded border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <X size={13} />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#6B7280]">
                          {leave.reviewed_at
                            ? new Date(leave.reviewed_at).toLocaleDateString("en-IN")
                            : "—"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B45]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5E7EB] rounded-lg shadow-xl max-w-md w-full overflow-hidden">
            <div className="h-[3px] bg-[#B99656]" />
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <h3
                className="text-base font-bold text-[#142B45]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Submit Leave Application
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#6B7280] hover:text-[#142B45]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Employee *
                </label>
                <select
                  value={form.employee_id}
                  onChange={(e) =>
                    setForm({ ...form, employee_id: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.full_name} ({emp.employee_code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Leave Type
                </label>
                <select
                  value={form.leave_type}
                  onChange={(e) =>
                    setForm({ ...form, leave_type: e.target.value as LeaveType })
                  }
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                >
                  <option value="casual">Casual Leave</option>
                  <option value="sick">Sick Leave</option>
                  <option value="earned">Earned Leave</option>
                  <option value="unpaid">Unpaid Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    From Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.start_date}
                    onChange={(e) =>
                      setForm({ ...form, start_date: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    To Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.end_date}
                    onChange={(e) =>
                      setForm({ ...form, end_date: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Reason *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="Provide reason for leave..."
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-2.5 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E5E7EB]">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={busy}>
                  {busy ? "Submitting..." : "Submit Request"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
