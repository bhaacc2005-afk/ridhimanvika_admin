"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { saveEmployeeAction } from "@/app/dashboard/actions";
import type {
  Department,
  Employee,
  EmployeeStatus,
  EmploymentType,
} from "@/lib/types";

interface EmployeeFormProps {
  departments: Department[];
  managers: Array<{ id: string; full_name: string; employee_code: string }>;
  suggestedCode: string;
  initialEmployee?: Employee | null;
}

export function EmployeeForm({
  departments,
  managers,
  suggestedCode,
  initialEmployee,
}: EmployeeFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialEmployee?.id);

  const [form, setForm] = useState({
    employee_code: initialEmployee?.employee_code || suggestedCode,
    full_name: initialEmployee?.full_name || "",
    email: initialEmployee?.email || "",
    phone: initialEmployee?.phone || "",
    alternate_phone: initialEmployee?.alternate_phone || "",
    department_id: initialEmployee?.department_id || "",
    designation: initialEmployee?.designation || "",
    employment_type: (initialEmployee?.employment_type || "full_time") as EmploymentType,
    status: (initialEmployee?.status || "active") as EmployeeStatus,
    joining_date:
      initialEmployee?.joining_date || new Date().toISOString().slice(0, 10),
    date_of_birth: initialEmployee?.date_of_birth || "",
    gender: (initialEmployee?.gender || "") as "male" | "female" | "other" | "",
    blood_group: initialEmployee?.blood_group || "",
    address: initialEmployee?.address || "",
    city: initialEmployee?.city || "Hyderabad",
    state: initialEmployee?.state || "Telangana",
    emergency_contact_name: initialEmployee?.emergency_contact_name || "",
    emergency_contact_phone: initialEmployee?.emergency_contact_phone || "",
    aadhar_last4: initialEmployee?.aadhar_last4 || "",
    pan_number: initialEmployee?.pan_number || "",
    bank_account_last4: initialEmployee?.bank_account_last4 || "",
    uan_number: initialEmployee?.uan_number || "",
    esic_number: initialEmployee?.esic_number || "",
    monthly_salary: String(initialEmployee?.monthly_salary ?? 0),
    reporting_manager_id: initialEmployee?.reporting_manager_id || "",
    notes: initialEmployee?.notes || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.employee_code.trim() || !form.full_name.trim() || !form.phone.trim() || !form.designation.trim()) {
      setError("Employee Code, Full Name, Phone Number, and Designation are required.");
      return;
    }

    setLoading(true);
    const res = await saveEmployeeAction({
      id: initialEmployee?.id,
      ...form,
      department_id: form.department_id || null,
      date_of_birth: form.date_of_birth || null,
      gender: form.gender || null,
      monthly_salary: Number(form.monthly_salary) || 0,
      reporting_manager_id: form.reporting_manager_id || null,
    });
    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    router.push(res.id ? `/dashboard/employees/${res.id}` : "/dashboard/employees");
    router.refresh();
  };

  const inputClass =
    "w-full px-4 py-2.5 rounded border border-[#E5E7EB] bg-white text-sm text-[#142B45] placeholder:text-[#6B7280]/60 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45] transition-colors";
  const labelClass =
    "block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <Button href="/dashboard/employees" variant="secondary" size="sm">
          <ArrowLeft size={14} className="mr-1.5" />
          Back to Directory
        </Button>
      </div>

      {/* Section 1: Core Employment Details */}
      <div className="bg-white border border-[#E5E7EB] rounded p-6 sm:p-8 shadow-xs space-y-5">
        <div className="pb-3 border-b border-[#E5E7EB]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
            Section 01
          </span>
          <h2
            className="text-lg font-bold text-[#142B45]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Employment &amp; Division Assignment
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label className={labelClass}>
              Employee Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.employee_code}
              onChange={(e) => setForm({ ...form, employee_code: e.target.value })}
              placeholder="RME-001"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="e.g. Suresh Reddy"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Designation / Role <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder="e.g. Heavy Vehicle Driver / Site Supervisor"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Department / Division</label>
            <select
              value={form.department_id}
              onChange={(e) => setForm({ ...form, department_id: e.target.value })}
              className={inputClass}
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Employment Type</label>
            <select
              value={form.employment_type}
              onChange={(e) =>
                setForm({
                  ...form,
                  employment_type: e.target.value as EmploymentType,
                })
              }
              className={inputClass}
            >
              <option value="full_time">Full Time</option>
              <option value="contract">Contract</option>
              <option value="daily_wage">Daily Wage</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as EmployeeStatus })
              }
              className={inputClass}
            >
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="inactive">Inactive</option>
              <option value="terminated">Terminated</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Joining Date</label>
            <input
              type="date"
              value={form.joining_date}
              onChange={(e) => setForm({ ...form, joining_date: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Monthly Salary / Rate (INR)</label>
            <input
              type="number"
              min="0"
              value={form.monthly_salary}
              onChange={(e) => setForm({ ...form, monthly_salary: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Reporting Manager</label>
            <select
              value={form.reporting_manager_id}
              onChange={(e) =>
                setForm({ ...form, reporting_manager_id: e.target.value })
              }
              className={inputClass}
            >
              <option value="">None / Direct Management</option>
              {managers
                .filter((m) => m.id !== initialEmployee?.id)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name} ({m.employee_code})
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Personal & Contact */}
      <div className="bg-white border border-[#E5E7EB] rounded p-6 sm:p-8 shadow-xs space-y-5">
        <div className="pb-3 border-b border-[#E5E7EB]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
            Section 02
          </span>
          <h2
            className="text-lg font-bold text-[#142B45]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Contact &amp; Personal Details
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label className={labelClass}>
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Alternate Phone</label>
            <input
              type="tel"
              value={form.alternate_phone}
              onChange={(e) =>
                setForm({ ...form, alternate_phone: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Date of Birth</label>
            <input
              type="date"
              value={form.date_of_birth}
              onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Gender</label>
            <select
              value={form.gender}
              onChange={(e) =>
                setForm({
                  ...form,
                  gender: e.target.value as "male" | "female" | "other" | "",
                })
              }
              className={inputClass}
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Blood Group</label>
            <input
              type="text"
              value={form.blood_group}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
              placeholder="e.g. O+"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Emergency Contact Name</label>
            <input
              type="text"
              value={form.emergency_contact_name}
              onChange={(e) =>
                setForm({ ...form, emergency_contact_name: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Emergency Contact Phone</label>
            <input
              type="tel"
              value={form.emergency_contact_phone}
              onChange={(e) =>
                setForm({ ...form, emergency_contact_phone: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>City / State</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City"
                className={inputClass}
              />
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="State"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div>
          <label className={labelClass}>Residential Address</label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {/* Section 3: Statutory & Compliance */}
      <div className="bg-white border border-[#E5E7EB] rounded p-6 sm:p-8 shadow-xs space-y-5">
        <div className="pb-3 border-b border-[#E5E7EB]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
            Section 03
          </span>
          <h2
            className="text-lg font-bold text-[#142B45]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Statutory &amp; Payroll Identifiers
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className={labelClass}>Aadhar (Last 4)</label>
            <input
              type="text"
              maxLength={4}
              value={form.aadhar_last4}
              onChange={(e) => setForm({ ...form, aadhar_last4: e.target.value })}
              placeholder="1234"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>PAN Number</label>
            <input
              type="text"
              maxLength={10}
              value={form.pan_number}
              onChange={(e) => setForm({ ...form, pan_number: e.target.value })}
              placeholder="ABCDE1234F"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Bank A/C (Last 4)</label>
            <input
              type="text"
              maxLength={4}
              value={form.bank_account_last4}
              onChange={(e) =>
                setForm({ ...form, bank_account_last4: e.target.value })
              }
              placeholder="5678"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>UAN Number</label>
            <input
              type="text"
              value={form.uan_number}
              onChange={(e) => setForm({ ...form, uan_number: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>ESIC Number</label>
            <input
              type="text"
              value={form.esic_number}
              onChange={(e) => setForm({ ...form, esic_number: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Operational Notes</label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="License details, uniform issue, shift notes..."
            className={inputClass}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3.5 bg-red-50 border border-red-200 rounded text-red-700 text-xs font-medium"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button href="/dashboard/employees" variant="secondary" size="md">
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="md" disabled={loading}>
          <Save size={15} className="mr-2" />
          {loading
            ? "Saving..."
            : isEdit
            ? "Save Changes"
            : "Create Employee"}
        </Button>
      </div>
    </form>
  );
}
