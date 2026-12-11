"use client";

import { useState, useMemo, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Users,
  Briefcase,
  X,
  AlertCircle,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { divisionPresets } from "@/data/divisions";
import { saveStaffAction, deleteStaffAction } from "@/app/dashboard/actions";
import type { StaffMember } from "@/lib/types";

interface StaffDirectoryClientProps {
  staff: StaffMember[];
  fieldOptions: string[];
  suggestedCode: string;
}

export function StaffDirectoryClient({
  staff,
  fieldOptions,
  suggestedCode,
}: StaffDirectoryClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const allFieldChoices = useMemo(() => {
    const set = new Set<string>([
      ...divisionPresets.map((d) => d.name),
      ...fieldOptions,
      ...staff.map((s) => s.departments?.name || s.designation).filter(Boolean),
    ]);
    return Array.from(set).sort();
  }, [fieldOptions, staff]);

  const [form, setForm] = useState({
    full_name: "",
    employee_code: suggestedCode,
    phone: "",
    working_field: allFieldChoices[0] || "Transport Services",
    custom_field: "",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((item) => {
      const workField = item.departments?.name || item.designation;
      if (fieldFilter !== "all" && workField !== fieldFilter) return false;
      if (q) {
        const hay = `${item.full_name} ${item.employee_code} ${item.phone} ${workField}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staff, search, fieldFilter]);

  const activeFieldsCount = useMemo(() => {
    return new Set(
      staff.map((s) => s.departments?.name || s.designation).filter(Boolean)
    ).size;
  }, [staff]);

  const openAddModal = () => {
    setEditing(null);
    setForm({
      full_name: "",
      employee_code: suggestedCode,
      phone: "",
      working_field: allFieldChoices[0] || "Transport Services",
      custom_field: "",
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item: StaffMember) => {
    const workField = item.departments?.name || item.designation;
    const isPreset = allFieldChoices.includes(workField);
    setEditing(item);
    setForm({
      full_name: item.full_name,
      employee_code: item.employee_code,
      phone: item.phone,
      working_field: isPreset ? workField : "__custom__",
      custom_field: isPreset ? "" : workField,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const resolvedField =
      form.working_field === "__custom__"
        ? form.custom_field.trim()
        : form.working_field.trim();

    if (
      !form.full_name.trim() ||
      !form.employee_code.trim() ||
      !form.phone.trim() ||
      !resolvedField
    ) {
      setError(
        "Please fill in Staff Name, Employee ID, Phone Number, and Working Field."
      );
      return;
    }

    setBusy(true);
    const res = await saveStaffAction({
      id: editing?.id,
      full_name: form.full_name,
      employee_code: form.employee_code,
      phone: form.phone,
      working_field: resolvedField,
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
    const res = await deleteStaffAction(deleteTarget.id);
    setBusy(false);
    if (!res.error) {
      setDeleteTarget(null);
      router.refresh();
    }
  };

  const inputClass =
    "w-full px-4 py-2.5 rounded border border-[#E5E7EB] bg-white text-sm text-[#142B45] placeholder:text-[#6B7280]/60 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45] transition-colors";
  const labelClass =
    "block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1.5";

  return (
    <div className="space-y-6">
      {/* Header + 2 Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-6 bg-white border border-[#E5E7EB] rounded p-5 shadow-xs border-l-4 border-l-[#B99656] flex flex-col justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B99656]">
              M/S Ridhimanvika Enterprises
            </span>
            <h2
              className="text-xl font-bold text-[#142B45] mt-1"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Staff Directory
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Manage staff name, employee ID, phone number, and working field.
            </p>
          </div>
          <div>
            <Button variant="gold" size="sm" onClick={openAddModal}>
              <Plus size={15} className="mr-1.5" />
              Add Staff
            </Button>
          </div>
        </div>

        <div className="md:col-span-3 bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              Total Staff
            </span>
            <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
              <Users size={17} />
            </div>
          </div>
          <p
            className="text-3xl font-extrabold text-[#142B45] mt-3"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {staff.length}
          </p>
        </div>

        <div className="md:col-span-3 bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              Working Fields
            </span>
            <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
              <Briefcase size={17} />
            </div>
          </div>
          <p
            className="text-3xl font-extrabold text-[#142B45] mt-3"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {activeFieldsCount}
          </p>
        </div>
      </div>

      {/* Search & Field Filter */}
      <div className="bg-white border border-[#E5E7EB] rounded p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by staff name, employee ID, phone, or field..."
            className="w-full pl-9 pr-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] placeholder:text-[#6B7280]/70 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45]"
          />
        </div>

        <select
          value={fieldFilter}
          onChange={(e) => setFieldFilter(e.target.value)}
          className="w-full px-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] focus:border-[#142B45]"
        >
          <option value="all">All Working Fields ({staff.length})</option>
          {allFieldChoices.map((field) => (
            <option key={field} value={field}>
              {field}
            </option>
          ))}
        </select>
      </div>

      {/* Staff Table */}
      <div className="bg-white border border-[#E5E7EB] rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F6F7] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-5">Employee ID</th>
                <th className="py-3.5 px-5">Staff Name</th>
                <th className="py-3.5 px-5">Phone Number</th>
                <th className="py-3.5 px-5">Working Field</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-xs text-[#6B7280]"
                  >
                    {staff.length === 0
                      ? "No staff added yet. Click \"Add Staff\" to save your first record."
                      : "No staff match your search or selected field."}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const workField = item.departments?.name || item.designation;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F5F6F7]/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-xs font-bold text-[#142B45]">
                        {item.employee_code}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-[#142B45]">
                        {item.full_name}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#343A40]">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone size={13} className="text-[#B99656]" />
                          {item.phone}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-[#142B45]/5 text-[#142B45] border border-[#E5E7EB]">
                          {workField}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded border border-[#E5E7EB] text-[#142B45] hover:border-[#B99656] hover:bg-[#F5F6F7] cursor-pointer"
                            title="Edit Staff"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 rounded border border-[#E5E7EB] text-red-700 hover:border-red-300 hover:bg-red-50 cursor-pointer"
                            title="Delete Staff"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Staff Modal (Only 4 Fields) */}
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
                {editing ? "Edit Staff Details" : "Add Staff Member"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#6B7280] hover:text-[#142B45] p-1"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className={labelClass}>
                  Staff Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) =>
                    setForm({ ...form, full_name: e.target.value })
                  }
                  placeholder="e.g. Suresh Reddy"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Employee ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.employee_code}
                  onChange={(e) =>
                    setForm({ ...form, employee_code: e.target.value })
                  }
                  placeholder="e.g. RME-001"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="e.g. +91 98765 43210"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Working Field <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.working_field}
                  onChange={(e) =>
                    setForm({ ...form, working_field: e.target.value })
                  }
                  className={inputClass}
                >
                  {allFieldChoices.map((field) => (
                    <option key={field} value={field}>
                      {field}
                    </option>
                  ))}
                  <option value="__custom__">Other (Enter Custom Field)</option>
                </select>
              </div>

              {form.working_field === "__custom__" && (
                <div>
                  <label className={labelClass}>
                    Custom Working Field <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.custom_field}
                    onChange={(e) =>
                      setForm({ ...form, custom_field: e.target.value })
                    }
                    placeholder="e.g. Fleet Maintenance"
                    className={inputClass}
                  />
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 p-2.5 bg-red-50 border border-red-200 rounded text-red-700 text-xs font-medium">
                  <AlertCircle size={15} className="shrink-0" />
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
                  {busy ? "Saving..." : editing ? "Save Changes" : "Save Staff"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Staff Member"
        description={`Are you sure you want to remove ${deleteTarget?.full_name} (${deleteTarget?.employee_code})?`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
