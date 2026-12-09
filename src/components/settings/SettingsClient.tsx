"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Settings, Save, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { saveCompanySettingsAction } from "@/app/dashboard/actions";
import type { CompanySettings } from "@/lib/types";

interface SettingsClientProps {
  settings: CompanySettings | null;
  isAdmin: boolean;
}

const daysOfWeek = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function SettingsClient({ settings, isAdmin }: SettingsClientProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const [form, setForm] = useState({
    company_name: settings?.company_name || "Ridhimanvika Enterprises",
    registered_name: settings?.registered_name || "M/S RIDHIMANVIKA ENTERPRISES",
    address:
      settings?.address ||
      "H.No. 7-3-169, Gangamma Nilayam, Thirumala Garden, Bandlaguda, Rajendranagar, Ranga Reddy, Telangana, India",
    phone: settings?.phone || "+91 96768 98930",
    email: settings?.email || "ridhimanvikaenterprises@gmail.com",
    gst_number: settings?.gst_number || "",
    pan_number: settings?.pan_number || "",
    employee_id_prefix: settings?.employee_id_prefix || "RME",
    work_start_time: settings?.work_start_time?.slice(0, 5) || "09:30",
    work_end_time: settings?.work_end_time?.slice(0, 5) || "18:30",
    late_cutoff_minutes: String(settings?.late_cutoff_minutes ?? 15),
    weekly_off_days: settings?.weekly_off_days || ["Sunday"],
    annual_casual_leave: String(settings?.annual_casual_leave ?? 12),
    annual_sick_leave: String(settings?.annual_sick_leave ?? 8),
    annual_earned_leave: String(settings?.annual_earned_leave ?? 15),
  });

  const toggleDay = (day: string) => {
    setForm((prev) => ({
      ...prev,
      weekly_off_days: prev.weekly_off_days.includes(day)
        ? prev.weekly_off_days.filter((d) => d !== day)
        : [...prev.weekly_off_days, day],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    setError("");
    setSavedMsg("");

    const res = await saveCompanySettingsAction({
      id: settings?.id,
      ...form,
      late_cutoff_minutes: Number(form.late_cutoff_minutes) || 15,
      annual_casual_leave: Number(form.annual_casual_leave) || 12,
      annual_sick_leave: Number(form.annual_sick_leave) || 8,
      annual_earned_leave: Number(form.annual_earned_leave) || 15,
    });
    setSaving(false);

    if (res.error) {
      setError(res.error);
    } else {
      setSavedMsg("Company settings updated successfully.");
      router.refresh();
    }
  };

  const inputClass =
    "w-full px-4 py-2.5 rounded border border-[#E5E7EB] bg-white text-sm text-[#142B45] focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45] disabled:bg-gray-50";
  const labelClass =
    "block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
            <Settings size={18} />
          </div>
          <div>
            <h2
              className="text-base font-bold text-[#142B45]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Enterprise &amp; HR Policy Settings
            </h2>
            <p className="text-xs text-[#6B7280]">
              Configure legal registration details, working hours, employee ID prefix, and annual leave quotas.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded p-6 sm:p-8 shadow-xs space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#142B45] pb-3 border-b border-[#E5E7EB]">
          Corporate Identity &amp; Statutory Info
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Display Company Name</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Registered Entity Name</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.registered_name}
              onChange={(e) =>
                setForm({ ...form, registered_name: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Official Phone</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Official Email</label>
            <input
              type="email"
              disabled={!isAdmin}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>GSTIN</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.gst_number}
              onChange={(e) => setForm({ ...form, gst_number: e.target.value })}
              placeholder="Optional GST Number"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Company PAN</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.pan_number}
              onChange={(e) => setForm({ ...form, pan_number: e.target.value })}
              placeholder="Optional PAN"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Principal Business Address</label>
          <textarea
            rows={2}
            disabled={!isAdmin}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded p-6 sm:p-8 shadow-xs space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#142B45] pb-3 border-b border-[#E5E7EB]">
          Attendance &amp; Leave Policies
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <label className={labelClass}>Employee Code Prefix</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={form.employee_id_prefix}
              onChange={(e) =>
                setForm({ ...form, employee_id_prefix: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Shift Start Time</label>
            <input
              type="time"
              disabled={!isAdmin}
              value={form.work_start_time}
              onChange={(e) =>
                setForm({ ...form, work_start_time: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Shift End Time</label>
            <input
              type="time"
              disabled={!isAdmin}
              value={form.work_end_time}
              onChange={(e) =>
                setForm({ ...form, work_end_time: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Late Cutoff (Mins)</label>
            <input
              type="number"
              disabled={!isAdmin}
              value={form.late_cutoff_minutes}
              onChange={(e) =>
                setForm({ ...form, late_cutoff_minutes: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Casual Leave / Yr</label>
            <input
              type="number"
              disabled={!isAdmin}
              value={form.annual_casual_leave}
              onChange={(e) =>
                setForm({ ...form, annual_casual_leave: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Sick Leave / Yr</label>
            <input
              type="number"
              disabled={!isAdmin}
              value={form.annual_sick_leave}
              onChange={(e) =>
                setForm({ ...form, annual_sick_leave: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Earned Leave / Yr</label>
            <input
              type="number"
              disabled={!isAdmin}
              value={form.annual_earned_leave}
              onChange={(e) =>
                setForm({ ...form, annual_earned_leave: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Weekly Off Days</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {daysOfWeek.map((day) => {
              const active = form.weekly_off_days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#142B45] text-white border-[#142B45]"
                      : "bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#142B45]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded text-emerald-800 text-xs font-medium">
          <CheckCircle2 size={16} />
          <span>{savedMsg}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs font-medium">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {isAdmin ? (
        <div className="flex justify-end">
          <Button type="submit" variant="gold" size="md" disabled={saving}>
            <Save size={15} className="mr-2" />
            {saving ? "Saving..." : "Save Company Settings"}
          </Button>
        </div>
      ) : (
        <p className="text-xs text-[#6B7280]">
          Only Administrators can modify company settings.
        </p>
      )}
    </form>
  );
}
