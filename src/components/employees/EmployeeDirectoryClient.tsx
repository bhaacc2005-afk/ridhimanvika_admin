"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { deleteEmployeeAction } from "@/app/dashboard/actions";
import type { Department, Employee } from "@/lib/types";

interface EmployeeDirectoryClientProps {
  employees: Employee[];
  departments: Department[];
  canManage: boolean;
  initialStatusFilter?: string;
}

const PAGE_SIZE = 10;

export function EmployeeDirectoryClient({
  employees,
  departments,
  canManage,
  initialStatusFilter = "all",
}: EmployeeDirectoryClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      if (deptFilter !== "all" && emp.department_id !== deptFilter) return false;
      if (statusFilter !== "all" && emp.status !== statusFilter) return false;
      if (typeFilter !== "all" && emp.employment_type !== typeFilter) return false;
      if (q) {
        const hay = [
          emp.full_name,
          emp.employee_code,
          emp.designation,
          emp.phone,
          emp.email || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [employees, search, deptFilter, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    const res = await deleteEmployeeAction(deleteTarget.id);
    setDeleting(false);
    if (res.error) {
      setError(res.error);
    } else {
      setDeleteTarget(null);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar & Filters */}
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
              <Users size={18} />
            </div>
            <div>
              <h2
                className="text-base font-bold text-[#142B45]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Personnel Register ({filtered.length})
              </h2>
              <p className="text-xs text-[#6B7280]">
                Search, filter by department or employment status, and inspect employee records.
              </p>
            </div>
          </div>

          {canManage && (
            <Button href="/dashboard/employees/new" variant="gold" size="sm">
              <Plus size={15} className="mr-1.5" />
              Add Employee
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#E5E7EB]">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, code, phone..."
              className="w-full pl-9 pr-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] placeholder:text-[#6B7280]/70 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45]"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] focus:border-[#142B45]"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] focus:border-[#142B45]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="on_leave">On Leave</option>
            <option value="inactive">Inactive</option>
            <option value="terminated">Terminated</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] focus:border-[#142B45]"
          >
            <option value="all">All Engagement Types</option>
            <option value="full_time">Full Time</option>
            <option value="contract">Contract</option>
            <option value="daily_wage">Daily Wage</option>
          </select>
        </div>

        {error && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2.5">
            {error}
          </p>
        )}
      </div>

      {/* Employee Table */}
      <div className="bg-white border border-[#E5E7EB] rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F6F7] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-4">Emp Code</th>
                <th className="py-3.5 px-4">Full Name &amp; Role</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-[#6B7280]">
                    No employees match the current search or filter criteria.
                  </td>
                </tr>
              ) : (
                pageItems.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#F5F6F7]/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#142B45]">
                      {emp.employee_code}
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/dashboard/employees/${emp.id}`}
                        className="font-semibold text-[#142B45] hover:text-[#B99656] transition-colors"
                      >
                        {emp.full_name}
                      </Link>
                      <p className="text-xs text-[#6B7280]">{emp.designation}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#343A40]">
                      {emp.departments?.name || "Unassigned"}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#343A40]">
                      <p className="font-medium">{emp.phone}</p>
                      {emp.email && (
                        <p className="text-[#6B7280] truncate max-w-44">{emp.email}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge value={emp.employment_type} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge value={emp.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/dashboard/employees/${emp.id}`}
                          className="p-1.5 rounded border border-[#E5E7EB] text-[#142B45] hover:border-[#B99656] hover:bg-[#F5F6F7]"
                          title="View Profile"
                        >
                          <Eye size={14} />
                        </Link>
                        {canManage && (
                          <>
                            <Link
                              href={`/dashboard/employees/${emp.id}/edit`}
                              className="p-1.5 rounded border border-[#E5E7EB] text-[#142B45] hover:border-[#B99656] hover:bg-[#F5F6F7]"
                              title="Edit Employee"
                            >
                              <Pencil size={14} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(emp)}
                              className="p-1.5 rounded border border-[#E5E7EB] text-red-700 hover:border-red-300 hover:bg-red-50 cursor-pointer"
                              title="Delete Employee"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#E5E7EB] bg-[#F5F6F7]/50 flex items-center justify-between text-xs text-[#6B7280]">
          <span>
            Showing{" "}
            <strong className="text-[#142B45]">
              {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
            </strong>{" "}
            to{" "}
            <strong className="text-[#142B45]">
              {Math.min(safePage * PAGE_SIZE, filtered.length)}
            </strong>{" "}
            of <strong className="text-[#142B45]">{filtered.length}</strong> employees
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-[#E5E7EB] bg-white text-[#142B45] disabled:opacity-40 cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-2 font-semibold text-[#142B45]">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded border border-[#E5E7EB] bg-white text-[#142B45] disabled:opacity-40 cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Employee Record"
        description={`Are you sure you want to permanently remove ${deleteTarget?.full_name} (${deleteTarget?.employee_code})? This will also delete their attendance, leave, and document records.`}
        confirmLabel="Delete Employee"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
