import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Building2,
  ShieldCheck,
  FileText,
  Briefcase,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAuth, canManageEmployees } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface EmployeeProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function EmployeeProfilePage({
  params,
}: EmployeeProfilePageProps) {
  const session = await requireAuth();
  const { id } = await params;
  const supabase = await createClient();

  const [
    { data: employee },
    { data: attendanceLogs },
    { data: leaveRequests },
    { data: documents },
    { data: siteAssignments },
  ] = await Promise.all([
    supabase
      .from("employees")
      .select("*, departments(id, name, code, icon_name)")
      .eq("id", id)
      .single(),
    supabase
      .from("attendance")
      .select("*")
      .eq("employee_id", id)
      .order("attendance_date", { ascending: false })
      .limit(10),
    supabase
      .from("leave_requests")
      .select("*")
      .eq("employee_id", id)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("employee_documents")
      .select("*")
      .eq("employee_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("site_assignments")
      .select("*, project_sites(id, name, site_code, client_organization, location)")
      .eq("employee_id", id)
      .order("assigned_from", { ascending: false }),
  ]);

  if (!employee) notFound();

  const canEdit = canManageEmployees(session.profile.role);
  const dept = Array.isArray(employee.departments)
    ? employee.departments[0]
    : employee.departments;
  const initials = employee.full_name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button href="/dashboard/employees" variant="secondary" size="sm">
          <ArrowLeft size={14} className="mr-1.5" />
          Back to Employees
        </Button>
        {canEdit && (
          <Button
            href={`/dashboard/employees/${employee.id}/edit`}
            variant="primary"
            size="sm"
          >
            <Pencil size={14} className="mr-1.5" />
            Edit Profile
          </Button>
        )}
      </div>

      {/* Navy + Gold Corporate Profile Header Card */}
      <div className="bg-[#142B45] text-white rounded overflow-hidden shadow-sm relative">
        <div className="h-[3px] bg-[#B99656]" />
        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded bg-[#B99656] text-[#142B45] font-extrabold text-xl sm:text-2xl flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-white/10 text-[#B99656] border border-white/15">
                  {employee.employee_code}
                </span>
                <StatusBadge value={employee.status} />
                <StatusBadge value={employee.employment_type} />
              </div>
              <h2
                className="text-2xl sm:text-3xl font-bold text-white mt-2"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {employee.full_name}
              </h2>
              <p className="text-sm text-gray-200 mt-0.5">
                {employee.designation} • {dept?.name || "Unassigned Division"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-white/5 border border-white/10 rounded p-4 text-xs">
            <div>
              <span className="text-gray-400 uppercase tracking-wider text-[10px] block">
                Joining Date
              </span>
              <span className="font-semibold text-white mt-0.5 block">
                {employee.joining_date}
              </span>
            </div>
            <div>
              <span className="text-gray-400 uppercase tracking-wider text-[10px] block">
                Monthly Rate
              </span>
              <span className="font-semibold text-[#B99656] mt-0.5 block">
                ₹{Number(employee.monthly_salary || 0).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Personal + Statutory */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45] pb-3 border-b border-[#E5E7EB] flex items-center gap-2">
              <Building2 size={15} className="text-[#B99656]" />
              Contact &amp; Personal Information
            </h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-[#343A40]">
                <Phone size={15} className="text-[#B99656] shrink-0" />
                <span>{employee.phone}</span>
                {employee.alternate_phone && (
                  <span className="text-xs text-[#6B7280]">
                    / {employee.alternate_phone}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2.5 text-[#343A40]">
                <Mail size={15} className="text-[#B99656] shrink-0" />
                <span>{employee.email || "No email provided"}</span>
              </div>
              <div className="flex items-start gap-2.5 text-[#343A40]">
                <MapPin size={15} className="text-[#B99656] shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">
                  {employee.address || "Address not recorded"}
                  {employee.city ? `, ${employee.city}` : ""}
                  {employee.state ? `, ${employee.state}` : ""}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#6B7280]">
                <Calendar size={15} className="text-[#B99656] shrink-0" />
                <span>
                  DOB: {employee.date_of_birth || "—"} • Blood Group:{" "}
                  {employee.blood_group || "—"}
                </span>
              </div>
            </dl>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45] pb-3 border-b border-[#E5E7EB] flex items-center gap-2">
              <ShieldCheck size={15} className="text-[#B99656]" />
              Statutory &amp; Emergency Details
            </h3>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#6B7280]">Aadhar (Last 4)</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5">
                  {employee.aadhar_last4 ? `XXXX-${employee.aadhar_last4}` : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7280]">PAN Number</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5">
                  {employee.pan_number || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7280]">UAN Number</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5">
                  {employee.uan_number || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7280]">ESIC Number</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5">
                  {employee.esic_number || "—"}
                </dd>
              </div>
              <div className="col-span-2 pt-2 border-t border-[#E5E7EB]">
                <dt className="text-[#6B7280]">Emergency Contact</dt>
                <dd className="font-semibold text-[#142B45] mt-0.5">
                  {employee.emergency_contact_name || "—"}{" "}
                  {employee.emergency_contact_phone
                    ? `(${employee.emergency_contact_phone})`
                    : ""}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: Sites, Attendance, Leaves, Documents */}
        <div className="lg:col-span-7 space-y-6">
          {/* Site Assignments */}
          <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45] flex items-center gap-2">
                <Briefcase size={15} className="text-[#B99656]" />
                Project &amp; Site Assignments
              </h3>
              <Link
                href="/dashboard/sites"
                className="text-xs font-semibold text-[#142B45] hover:text-[#B99656]"
              >
                Manage Sites &rarr;
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {!siteAssignments || siteAssignments.length === 0 ? (
                <p className="text-xs text-[#6B7280]">
                  Not currently assigned to any project site.
                </p>
              ) : (
                siteAssignments.map((sa) => {
                  const site = Array.isArray(sa.project_sites)
                    ? sa.project_sites[0]
                    : sa.project_sites;
                  return (
                    <div
                      key={sa.id}
                      className="border-l-2 border-[#B99656] pl-3.5 py-1 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#142B45]">
                          {site?.name || "Project Site"} ({site?.site_code})
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {sa.role_on_site} • {sa.shift} • From {sa.assigned_from}
                        </p>
                      </div>
                      <StatusBadge value={sa.is_active ? "active" : "completed"} />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent Attendance */}
          <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45] pb-3 border-b border-[#E5E7EB]">
              Recent Attendance Logs
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#6B7280] border-b border-[#E5E7EB]">
                    <th className="py-2">Date</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">In / Out</th>
                    <th className="py-2">OT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {!attendanceLogs || attendanceLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 text-[#6B7280] text-center">
                        No attendance logs recorded yet.
                      </td>
                    </tr>
                  ) : (
                    attendanceLogs.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2.5 font-medium text-[#142B45]">
                          {a.attendance_date}
                        </td>
                        <td className="py-2.5">
                          <StatusBadge value={a.status} />
                        </td>
                        <td className="py-2.5 text-[#6B7280]">
                          {a.check_in || "—"} – {a.check_out || "—"}
                        </td>
                        <td className="py-2.5 text-[#343A40]">
                          {a.overtime_hours}h
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Leaves & Documents Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45] pb-3 border-b border-[#E5E7EB]">
                Leave History
              </h3>
              <div className="mt-3 space-y-2.5">
                {!leaveRequests || leaveRequests.length === 0 ? (
                  <p className="text-xs text-[#6B7280]">No leave requests.</p>
                ) : (
                  leaveRequests.slice(0, 4).map((l) => (
                    <div
                      key={l.id}
                      className="flex items-center justify-between text-xs border-b border-[#E5E7EB] pb-2 last:border-0"
                    >
                      <div>
                        <p className="font-semibold text-[#142B45] uppercase">
                          {l.leave_type} ({l.total_days}d)
                        </p>
                        <p className="text-[#6B7280]">{l.start_date}</p>
                      </div>
                      <StatusBadge value={l.status} />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#142B45] flex items-center gap-1.5">
                  <FileText size={14} className="text-[#B99656]" />
                  Documents
                </h3>
                <Link
                  href="/dashboard/documents"
                  className="text-[11px] font-semibold text-[#142B45] hover:text-[#B99656]"
                >
                  Upload &rarr;
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {!documents || documents.length === 0 ? (
                  <p className="text-xs text-[#6B7280]">No documents uploaded.</p>
                ) : (
                  documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="text-xs border-b border-[#E5E7EB] pb-2 last:border-0"
                    >
                      <p className="font-semibold text-[#142B45] truncate">
                        {doc.title}
                      </p>
                      <p className="text-[#6B7280] uppercase text-[10px]">
                        {doc.category.replace("_", " ")}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
