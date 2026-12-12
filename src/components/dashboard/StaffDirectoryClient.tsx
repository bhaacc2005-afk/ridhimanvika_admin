"use client";

import { useState, useMemo, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Users,
  Briefcase,
  X,
  AlertCircle,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { divisionPresets } from "@/data/divisions";
import { saveStaffAction, deleteStaffAction } from "@/app/dashboard/actions";
import type { StaffMember } from "@/lib/types";

interface StaffDirectoryClientProps {
  staff: StaffMember[];
  serviceOptions: string[];
  initialError?: string;
}

function formatAadhaar(raw: string | null): string {
  if (!raw) return "—";
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 12) return raw;
  return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
}

function getDisplayName(item: StaffMember): string {
  if (item.first_name || item.last_name) {
    return `${item.first_name || ""} ${item.last_name || ""}`.trim();
  }
  return item.full_name || "Employee";
}

export function StaffDirectoryClient({
  staff,
  serviceOptions,
  initialError = "",
}: StaffDirectoryClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [viewing, setViewing] = useState<StaffMember | null>(null);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const allServices = useMemo(() => {
    const set = new Set<string>([
      ...divisionPresets.map((d) => d.name),
      ...serviceOptions,
      ...staff.map((s) => s.departments?.name || s.designation).filter(Boolean),
    ]);
    return Array.from(set).sort();
  }, [serviceOptions, staff]);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    aadhaar_number: "",
    pan_number: "",
    date_of_birth: "",
    phone: "",
    present_address: "",
    service_name: allServices[0] || "Transport Services",
    custom_service: "",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((item) => {
      const service = item.departments?.name || item.designation;
      if (serviceFilter !== "all" && service !== serviceFilter) return false;
      if (q) {
        const hay = [
          getDisplayName(item),
          item.phone,
          item.aadhaar_number || "",
          item.pan_number || "",
          item.present_address || "",
          service,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staff, search, serviceFilter]);

  const activeServicesCount = useMemo(() => {
    return new Set(
      staff.map((s) => s.departments?.name || s.designation).filter(Boolean)
    ).size;
  }, [staff]);

  const openAddModal = () => {
    setEditing(null);
    setForm({
      first_name: "",
      last_name: "",
      aadhaar_number: "",
      pan_number: "",
      date_of_birth: "",
      phone: "",
      present_address: "",
      service_name: allServices[0] || "Transport Services",
      custom_service: "",
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item: StaffMember) => {
    const service = item.departments?.name || item.designation;
    const isPreset = allServices.includes(service);
    const nameParts = (item.full_name || "").split(" ");
    setEditing(item);
    setForm({
      first_name: item.first_name || nameParts[0] || "",
      last_name: item.last_name || nameParts.slice(1).join(" ") || "",
      aadhaar_number: item.aadhaar_number || "",
      pan_number: item.pan_number || "",
      date_of_birth: item.date_of_birth || "",
      phone: item.phone || "",
      present_address: item.present_address || "",
      service_name: isPreset ? service : "__custom__",
      custom_service: isPreset ? "" : service,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const resolvedService =
      form.service_name === "__custom__"
        ? form.custom_service.trim()
        : form.service_name.trim();

    if (
      !form.first_name.trim() ||
      !form.last_name.trim() ||
      !form.aadhaar_number.trim() ||
      !form.pan_number.trim() ||
      !form.date_of_birth.trim() ||
      !form.phone.trim() ||
      !form.present_address.trim() ||
      !resolvedService
    ) {
      setError("Please fill in all 8 employee details.");
      return;
    }

    setBusy(true);
    const res = await saveStaffAction({
      id: editing?.id,
      first_name: form.first_name,
      last_name: form.last_name,
      aadhaar_number: form.aadhaar_number,
      pan_number: form.pan_number,
      date_of_birth: form.date_of_birth,
      phone: form.phone,
      present_address: form.present_address,
      service_name: resolvedService,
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
    "w-full px-3.5 py-2.5 rounded border border-[#E5E7EB] bg-white text-sm text-[#142B45] placeholder:text-[#6B7280]/60 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45] transition-colors";
  const labelClass =
    "block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1.5";

  return (
    <div className="space-y-6">
      {initialError && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3.5 bg-red-50 border border-red-200 rounded text-red-700 text-xs font-medium"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>Database error: {initialError}</span>
        </div>
      )}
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
              Employee Directory
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Store employee identity, contact, address, and assigned service division.
            </p>
          </div>
          <div>
            <Button variant="gold" size="sm" onClick={openAddModal}>
              <Plus size={15} className="mr-1.5" />
              Add Employee
            </Button>
          </div>
        </div>

        <div className="md:col-span-3 bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              Total Employees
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
              Active Services
            </span>
            <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
              <Briefcase size={17} />
            </div>
          </div>
          <p
            className="text-3xl font-extrabold text-[#142B45] mt-3"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {activeServicesCount}
          </p>
        </div>
      </div>

      {/* Search & Service Filter */}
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
            placeholder="Search by name, Aadhaar, PAN, phone, address..."
            className="w-full pl-9 pr-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] placeholder:text-[#6B7280]/70 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45]"
          />
        </div>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="w-full px-3 py-2 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45] focus:border-[#142B45]"
        >
          <option value="all">All Services ({staff.length})</option>
          {allServices.map((svc) => (
            <option key={svc} value={svc}>
              {svc}
            </option>
          ))}
        </select>
      </div>

      {/* Employees Table */}
      <div className="bg-white border border-[#E5E7EB] rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F6F7] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-4">Employee Name</th>
                <th className="py-3.5 px-4">Service Serving</th>
                <th className="py-3.5 px-4">Phone &amp; DOB</th>
                <th className="py-3.5 px-4">Aadhaar &amp; PAN</th>
                <th className="py-3.5 px-4">Present Address</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs text-[#6B7280]"
                  >
                    {staff.length === 0
                      ? "No employees added yet. Click \"Add Employee\" to save your first record."
                      : "No employees match your search or selected service."}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const service = item.departments?.name || item.designation;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F5F6F7]/70 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#142B45]">
                          {getDisplayName(item)}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-[#142B45]/5 text-[#142B45] border border-[#E5E7EB]">
                          {service}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#343A40]">
                        <p className="font-medium inline-flex items-center gap-1.5">
                          <Phone size={12} className="text-[#B99656]" />
                          {item.phone}
                        </p>
                        <p className="text-[#6B7280] mt-0.5">
                          DOB: {item.date_of_birth || "—"}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-[#142B45]">
                        <p>AADHAAR: {formatAadhaar(item.aadhaar_number)}</p>
                        <p className="text-[#6B7280] mt-0.5">
                          PAN: {item.pan_number || "—"}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#6B7280] max-w-xs">
                        <p className="line-clamp-2">
                          {item.present_address || "—"}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewing(item)}
                            className="p-1.5 rounded border border-[#E5E7EB] text-[#142B45] hover:border-[#B99656] hover:bg-[#F5F6F7] cursor-pointer"
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded border border-[#E5E7EB] text-[#142B45] hover:border-[#B99656] hover:bg-[#F5F6F7] cursor-pointer"
                            title="Edit Employee"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 rounded border border-[#E5E7EB] text-red-700 hover:border-red-300 hover:bg-red-50 cursor-pointer"
                            title="Delete Employee"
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

      {/* Add / Edit Employee Modal (8 Fields) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B45]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5E7EB] rounded-lg shadow-xl max-w-xl w-full max-h-[92vh] overflow-y-auto">
            <div className="h-[3px] bg-[#B99656]" />
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 bg-white z-10">
              <h3
                className="text-base font-bold text-[#142B45]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {editing ? "Edit Employee Details" : "Add Employee Details"}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    1. First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.first_name}
                    onChange={(e) =>
                      setForm({ ...form, first_name: e.target.value })
                    }
                    placeholder="e.g. Suresh"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    2. Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.last_name}
                    onChange={(e) =>
                      setForm({ ...form, last_name: e.target.value })
                    }
                    placeholder="e.g. Reddy"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    3. Aadhaar Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={14}
                    value={form.aadhaar_number}
                    onChange={(e) =>
                      setForm({ ...form, aadhaar_number: e.target.value })
                    }
                    placeholder="12-digit Aadhaar (e.g. 123456789012)"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    4. PAN Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={form.pan_number}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pan_number: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="e.g. ABCDE1234F"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    5. Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date_of_birth}
                    onChange={(e) =>
                      setForm({ ...form, date_of_birth: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    6. Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  7. Present Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.present_address}
                  onChange={(e) =>
                    setForm({ ...form, present_address: e.target.value })
                  }
                  placeholder="House No, Street, Area, City, State, PIN"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  8. Service They Are Serving{" "}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.service_name}
                  onChange={(e) =>
                    setForm({ ...form, service_name: e.target.value })
                  }
                  className={inputClass}
                >
                  {allServices.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                  <option value="__custom__">Other (Enter Custom Service)</option>
                </select>
              </div>

              {form.service_name === "__custom__" && (
                <div>
                  <label className={labelClass}>
                    Custom Service Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.custom_service}
                    onChange={(e) =>
                      setForm({ ...form, custom_service: e.target.value })
                    }
                    placeholder="Enter service division"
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
                  {busy
                    ? "Saving..."
                    : editing
                    ? "Save Changes"
                    : "Save Employee"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Employee Details Modal */}
      {viewing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B45]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5E7EB] rounded-lg shadow-xl max-w-lg w-full overflow-hidden">
            <div className="h-[3px] bg-[#B99656]" />
            <div className="px-6 py-4 bg-[#142B45] text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#B99656]">
                  {viewing.departments?.name || viewing.designation}
                </span>
                <h3
                  className="text-lg font-bold text-white"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  {getDisplayName(viewing)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="text-gray-300 hover:text-white p-1"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-[#F5F6F7] rounded border border-[#E5E7EB]">
                <span className="text-[#6B7280] uppercase font-bold text-[10px] block">
                  First Name
                </span>
                <span className="text-sm font-semibold text-[#142B45] mt-0.5 block">
                  {viewing.first_name || "—"}
                </span>
              </div>
              <div className="p-3 bg-[#F5F6F7] rounded border border-[#E5E7EB]">
                <span className="text-[#6B7280] uppercase font-bold text-[10px] block">
                  Last Name
                </span>
                <span className="text-sm font-semibold text-[#142B45] mt-0.5 block">
                  {viewing.last_name || "—"}
                </span>
              </div>
              <div className="p-3 bg-[#F5F6F7] rounded border border-[#E5E7EB]">
                <span className="text-[#6B7280] uppercase font-bold text-[10px] flex items-center gap-1">
                  <CreditCard size={11} className="text-[#B99656]" />
                  Aadhaar Number
                </span>
                <span className="text-sm font-mono font-semibold text-[#142B45] mt-0.5 block">
                  {formatAadhaar(viewing.aadhaar_number)}
                </span>
              </div>
              <div className="p-3 bg-[#F5F6F7] rounded border border-[#E5E7EB]">
                <span className="text-[#6B7280] uppercase font-bold text-[10px] flex items-center gap-1">
                  <CreditCard size={11} className="text-[#B99656]" />
                  PAN Number
                </span>
                <span className="text-sm font-mono font-semibold text-[#142B45] mt-0.5 block">
                  {viewing.pan_number || "—"}
                </span>
              </div>
              <div className="p-3 bg-[#F5F6F7] rounded border border-[#E5E7EB]">
                <span className="text-[#6B7280] uppercase font-bold text-[10px] flex items-center gap-1">
                  <Calendar size={11} className="text-[#B99656]" />
                  Date of Birth
                </span>
                <span className="text-sm font-semibold text-[#142B45] mt-0.5 block">
                  {viewing.date_of_birth || "—"}
                </span>
              </div>
              <div className="p-3 bg-[#F5F6F7] rounded border border-[#E5E7EB]">
                <span className="text-[#6B7280] uppercase font-bold text-[10px] flex items-center gap-1">
                  <Phone size={11} className="text-[#B99656]" />
                  Phone Number
                </span>
                <span className="text-sm font-semibold text-[#142B45] mt-0.5 block">
                  {viewing.phone}
                </span>
              </div>
              <div className="sm:col-span-2 p-3 bg-[#F5F6F7] rounded border border-[#E5E7EB]">
                <span className="text-[#6B7280] uppercase font-bold text-[10px] flex items-center gap-1">
                  <MapPin size={11} className="text-[#B99656]" />
                  Present Address
                </span>
                <span className="text-sm text-[#142B45] mt-0.5 block leading-relaxed">
                  {viewing.present_address || "—"}
                </span>
              </div>
              <div className="sm:col-span-2 p-3 bg-[#F5F6F7] rounded border border-[#E5E7EB]">
                <span className="text-[#6B7280] uppercase font-bold text-[10px] flex items-center gap-1">
                  <Briefcase size={11} className="text-[#B99656]" />
                  Service Serving
                </span>
                <span className="text-sm font-semibold text-[#142B45] mt-0.5 block">
                  {viewing.departments?.name || viewing.designation}
                </span>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E5E7EB] flex justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setViewing(null)}
              >
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  openEditModal(target);
                }}
              >
                <Pencil size={13} className="mr-1.5" />
                Edit
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Employee Record"
        description={`Are you sure you want to remove ${deleteTarget ? getDisplayName(deleteTarget) : "this employee"}?`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
