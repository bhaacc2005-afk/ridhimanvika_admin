"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Plus,
  UserPlus,
  Pencil,
  Users,
  X,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  saveProjectSiteAction,
  assignEmployeeToSiteAction,
  endSiteAssignmentAction,
} from "@/app/dashboard/actions";
import type {
  Department,
  ProjectSite,
  SiteAssignment,
  SiteStatus,
} from "@/lib/types";

interface SitesClientProps {
  sites: ProjectSite[];
  assignments: SiteAssignment[];
  departments: Department[];
  employees: Array<{ id: string; full_name: string; employee_code: string }>;
  canManage: boolean;
}

export function SitesClient({
  sites,
  assignments,
  departments,
  employees,
  canManage,
}: SitesClientProps) {
  const router = useRouter();
  const [siteModal, setSiteModal] = useState(false);
  const [editingSite, setEditingSite] = useState<ProjectSite | null>(null);
  const [assignModalSite, setAssignModalSite] = useState<ProjectSite | null>(
    null
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [siteForm, setSiteForm] = useState({
    site_code: "",
    name: "",
    client_organization: "",
    location: "",
    department_id: "",
    supervisor_id: "",
    status: "active" as SiteStatus,
    start_date: new Date().toISOString().slice(0, 10),
    end_date: "",
    required_headcount: "5",
    notes: "",
  });

  const [assignForm, setAssignForm] = useState({
    employee_id: employees[0]?.id || "",
    role_on_site: "Field Personnel",
    shift: "Day Shift (09:30 - 18:30)",
    assigned_from: new Date().toISOString().slice(0, 10),
  });

  const openCreateSite = () => {
    setEditingSite(null);
    setSiteForm({
      site_code: `SITE-${String(sites.length + 1).padStart(3, "0")}`,
      name: "",
      client_organization: "",
      location: "",
      department_id: departments[0]?.id || "",
      supervisor_id: "",
      status: "active",
      start_date: new Date().toISOString().slice(0, 10),
      end_date: "",
      required_headcount: "5",
      notes: "",
    });
    setError("");
    setSiteModal(true);
  };

  const openEditSite = (site: ProjectSite) => {
    setEditingSite(site);
    setSiteForm({
      site_code: site.site_code,
      name: site.name,
      client_organization: site.client_organization,
      location: site.location,
      department_id: site.department_id || "",
      supervisor_id: site.supervisor_id || "",
      status: site.status,
      start_date: site.start_date,
      end_date: site.end_date || "",
      required_headcount: String(site.required_headcount),
      notes: site.notes || "",
    });
    setError("");
    setSiteModal(true);
  };

  const handleSaveSite = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (
      !siteForm.site_code.trim() ||
      !siteForm.name.trim() ||
      !siteForm.client_organization.trim() ||
      !siteForm.location.trim()
    ) {
      setError("Site Code, Site Name, Client Organization, and Location are required.");
      return;
    }

    setBusy(true);
    const res = await saveProjectSiteAction({
      id: editingSite?.id,
      ...siteForm,
      department_id: siteForm.department_id || null,
      supervisor_id: siteForm.supervisor_id || null,
      end_date: siteForm.end_date || null,
      required_headcount: Number(siteForm.required_headcount) || 1,
    });
    setBusy(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    setSiteModal(false);
    router.refresh();
  };

  const handleAssignEmployee = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignModalSite || !assignForm.employee_id) return;
    setBusy(true);
    setError("");
    const res = await assignEmployeeToSiteAction({
      site_id: assignModalSite.id,
      ...assignForm,
    });
    setBusy(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    setAssignModalSite(null);
    router.refresh();
  };

  const handleEndAssignment = async (assignmentId: string) => {
    setBusy(true);
    await endSiteAssignmentAction(assignmentId);
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
            <MapPin size={18} />
          </div>
          <div>
            <h2
              className="text-base font-bold text-[#142B45]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Project &amp; Client Site Deployments ({sites.length})
            </h2>
            <p className="text-xs text-[#6B7280]">
              Track active client contracts, required headcount, supervisors, and assigned personnel.
            </p>
          </div>
        </div>

        {canManage && (
          <Button variant="gold" size="sm" onClick={openCreateSite}>
            <Plus size={15} className="mr-1.5" />
            Add Project Site
          </Button>
        )}
      </div>

      {/* Sites Cards */}
      {sites.length === 0 ? (
        <div className="bg-white border border-[#E5E7EB] rounded p-12 text-center text-xs text-[#6B7280]">
          No project sites created yet. Click &ldquo;Add Project Site&rdquo; to register your first contract site.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sites.map((site) => {
            const activeStaff = assignments.filter(
              (a) => a.site_id === site.id && a.is_active
            );
            return (
              <div
                key={site.id}
                className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs hover:border-[#B99656]/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-[#B99656] uppercase">
                        {site.site_code} • {site.departments?.name || "Operations"}
                      </span>
                      <h3
                        className="text-lg font-bold text-[#142B45] mt-0.5"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        {site.name}
                      </h3>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        {site.client_organization} — {site.location}
                      </p>
                    </div>
                    <StatusBadge value={site.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 text-xs bg-[#F5F6F7] p-3 rounded border border-[#E5E7EB]">
                    <div>
                      <span className="text-[#6B7280] block">Deployed</span>
                      <span className="font-bold text-[#142B45]">
                        {activeStaff.length} / {site.required_headcount}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6B7280] block">Supervisor</span>
                      <span className="font-semibold text-[#142B45] truncate block">
                        {site.supervisor?.full_name || "Unassigned"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#6B7280] block">Start Date</span>
                      <span className="font-semibold text-[#142B45]">
                        {site.start_date}
                      </span>
                    </div>
                  </div>

                  {/* Assigned Employees List */}
                  <div className="mt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2 flex items-center gap-1.5">
                      <Users size={13} className="text-[#B99656]" />
                      Active Personnel ({activeStaff.length})
                    </p>
                    {activeStaff.length === 0 ? (
                      <p className="text-xs text-[#6B7280] italic">
                        No employees assigned yet.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {activeStaff.map((a) => (
                          <div
                            key={a.id}
                            className="flex items-center justify-between gap-2 text-xs py-1.5 px-2.5 rounded bg-[#F5F6F7] border border-[#E5E7EB]"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-[#142B45]">
                                {a.employees?.full_name}
                              </span>{" "}
                              <span className="text-[#6B7280]">
                                ({a.employees?.employee_code}) • {a.role_on_site}
                              </span>
                            </div>
                            {canManage && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleEndAssignment(a.id)}
                                className="text-[11px] font-semibold text-red-700 hover:underline shrink-0 cursor-pointer"
                              >
                                Release
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {canManage && (
                  <div className="mt-5 pt-4 border-t border-[#E5E7EB] flex items-center justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openEditSite(site)}
                    >
                      <Pencil size={13} className="mr-1.5" />
                      Edit Site
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={employees.length === 0}
                      onClick={() => {
                        setError("");
                        setAssignModalSite(site);
                      }}
                    >
                      <UserPlus size={13} className="mr-1.5" />
                      Assign Staff
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Site Modal */}
      {siteModal && (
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
                {editingSite ? "Edit Project Site" : "Register Project Site"}
              </h3>
              <button
                type="button"
                onClick={() => setSiteModal(false)}
                className="text-[#6B7280] hover:text-[#142B45]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSite} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Site Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={siteForm.site_code}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, site_code: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Site / Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={siteForm.name}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, name: e.target.value })
                    }
                    placeholder="e.g. Bandlaguda Logistics Hub"
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Client Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={siteForm.client_organization}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        client_organization: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={siteForm.location}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, location: e.target.value })
                    }
                    placeholder="Hyderabad, Telangana"
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Division / Department
                  </label>
                  <select
                    value={siteForm.department_id}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        department_id: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  >
                    <option value="">Select</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Site Supervisor
                  </label>
                  <select
                    value={siteForm.supervisor_id}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        supervisor_id: e.target.value,
                      })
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    value={siteForm.status}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        status: e.target.value as SiteStatus,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  >
                    <option value="active">Active</option>
                    <option value="planned">Planned</option>
                    <option value="on_hold">On Hold</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Req. Headcount
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={siteForm.required_headcount}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        required_headcount: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={siteForm.start_date}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, start_date: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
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
                  onClick={() => setSiteModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={busy}>
                  {busy ? "Saving..." : "Save Site"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Staff Modal */}
      {assignModalSite && (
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
                Assign Staff to {assignModalSite.name}
              </h3>
              <button
                type="button"
                onClick={() => setAssignModalSite(null)}
                className="text-[#6B7280] hover:text-[#142B45]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAssignEmployee} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Employee *
                </label>
                <select
                  value={assignForm.employee_id}
                  onChange={(e) =>
                    setAssignForm({ ...assignForm, employee_id: e.target.value })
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
                  Role on Site
                </label>
                <input
                  type="text"
                  value={assignForm.role_on_site}
                  onChange={(e) =>
                    setAssignForm({ ...assignForm, role_on_site: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Shift
                </label>
                <input
                  type="text"
                  value={assignForm.shift}
                  onChange={(e) =>
                    setAssignForm({ ...assignForm, shift: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Assigned From
                </label>
                <input
                  type="date"
                  value={assignForm.assigned_from}
                  onChange={(e) =>
                    setAssignForm({
                      ...assignForm,
                      assigned_from: e.target.value,
                    })
                  }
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
                  onClick={() => setAssignModalSite(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={busy}>
                  {busy ? "Assigning..." : "Confirm Assignment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
