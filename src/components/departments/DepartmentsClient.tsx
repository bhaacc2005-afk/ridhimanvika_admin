"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Users, X, AlertCircle } from "lucide-react";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  saveDepartmentAction,
  deleteDepartmentAction,
} from "@/app/dashboard/actions";
import type { Department } from "@/lib/types";

interface DepartmentsClientProps {
  departments: Department[];
  employeeCounts: Record<string, number>;
  employees: Array<{ id: string; full_name: string; employee_code: string }>;
  canManage: boolean;
}

const iconOptions = [
  "Truck",
  "Package",
  "ClipboardList",
  "Users",
  "Sparkles",
  "Shield",
  "Zap",
  "HardHat",
  "Stethoscope",
  "Building2",
];

export function DepartmentsClient({
  departments,
  employeeCounts,
  employees,
  canManage,
}: DepartmentsClientProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    code: "",
    name: "",
    icon_name: "Building2",
    description: "",
    head_employee_id: "",
    is_active: true,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: "",
      name: "",
      icon_name: "Building2",
      description: "",
      head_employee_id: "",
      is_active: true,
    });
    setError("");
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditing(dept);
    setForm({
      code: dept.code,
      name: dept.name,
      icon_name: dept.icon_name || "Building2",
      description: dept.description || "",
      head_employee_id: dept.head_employee_id || "",
      is_active: dept.is_active,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.code.trim() || !form.name.trim()) {
      setError("Department code and name are required.");
      return;
    }

    setBusy(true);
    const res = await saveDepartmentAction({
      id: editing?.id,
      ...form,
      head_employee_id: form.head_employee_id || null,
    });
    setBusy(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setModalOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    const res = await deleteDepartmentAction(deleteTarget.id);
    setBusy(false);
    if (!res.error) {
      setDeleteTarget(null);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
            Organizational Structure
          </span>
          <h2
            className="text-lg font-bold text-[#142B45]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Service Divisions &amp; Departments ({departments.length})
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Aligned with M/S Ridhimanvika Enterprises operational service lines.
          </p>
        </div>

        {canManage && (
          <Button variant="gold" size="sm" onClick={openCreate}>
            <Plus size={15} className="mr-1.5" />
            Add Department
          </Button>
        )}
      </div>

      {/* Department Cards Grid - Matching ServicesOverview card styling */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const head = employees.find((e) => e.id === dept.head_employee_id);
          const count = employeeCounts[dept.id] || 0;
          return (
            <div
              key={dept.id}
              className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs hover:border-[#B99656]/50 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded bg-[#142B45]/5 flex items-center justify-center shrink-0">
                      <ServiceIcon
                        name={dept.icon_name || "Building2"}
                        size={18}
                        className="text-[#142B45]"
                      />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] font-bold text-[#B99656] uppercase">
                        {dept.code}
                      </span>
                      <h3 className="text-base font-semibold text-[#142B45] leading-snug">
                        {dept.name}
                      </h3>
                    </div>
                  </div>
                  <StatusBadge value={dept.is_active ? "active" : "inactive"} />
                </div>

                <p className="text-xs text-[#6B7280] leading-relaxed mt-3">
                  {dept.description || "Operational department."}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E5E7EB] flex items-center justify-between gap-2 text-xs">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#142B45]">
                    <Users size={14} className="text-[#B99656]" />
                    {count} {count === 1 ? "Employee" : "Employees"}
                  </span>
                  {head && (
                    <p className="text-[11px] text-[#6B7280] mt-0.5">
                      Lead: {head.full_name}
                    </p>
                  )}
                </div>

                {canManage && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(dept)}
                      className="p-1.5 rounded border border-[#E5E7EB] text-[#142B45] hover:border-[#B99656] cursor-pointer"
                      title="Edit Department"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(dept)}
                      className="p-1.5 rounded border border-[#E5E7EB] text-red-700 hover:border-red-300 hover:bg-red-50 cursor-pointer"
                      title="Delete Department"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B45]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5E7EB] rounded-lg shadow-xl max-w-lg w-full overflow-hidden">
            <div className="h-[3px] bg-[#B99656]" />
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <h3
                className="text-base font-bold text-[#142B45]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {editing ? "Edit Department" : "Create New Department"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#6B7280] hover:text-[#142B45] p-1"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="TRN"
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Department Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Transport Services"
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Icon
                  </label>
                  <select
                    value={form.icon_name}
                    onChange={(e) =>
                      setForm({ ...form, icon_name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  >
                    {iconOptions.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Department Head
                  </label>
                  <select
                    value={form.head_employee_id}
                    onChange={(e) =>
                      setForm({ ...form, head_employee_id: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  >
                    <option value="">Unassigned</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.full_name} ({emp.employee_code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#142B45]">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({ ...form, is_active: e.target.checked })
                  }
                />
                Active Department
              </label>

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
                  {busy ? "Saving..." : "Save Department"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Department"
        description={`Delete department "${deleteTarget?.name}"? Employees in this department will remain in the directory as Unassigned.`}
        confirmLabel="Delete Department"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
