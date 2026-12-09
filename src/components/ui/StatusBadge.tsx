import { cn } from "@/lib/utils";

const badgeStyles: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  present: "bg-emerald-50 text-emerald-700 border-emerald-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-[#142B45]/10 text-[#142B45] border-[#142B45]/20",

  on_leave: "bg-amber-50 text-amber-800 border-amber-200",
  late: "bg-amber-50 text-amber-800 border-amber-200",
  half_day: "bg-amber-50 text-amber-800 border-amber-200",
  pending: "bg-[#B99656]/15 text-[#8A6B2F] border-[#B99656]/40",
  planned: "bg-[#142B45]/5 text-[#142B45] border-[#E5E7EB]",
  on_hold: "bg-amber-50 text-amber-800 border-amber-200",

  absent: "bg-red-50 text-red-700 border-red-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  terminated: "bg-red-50 text-red-700 border-red-200",
  inactive: "bg-gray-100 text-[#6B7280] border-[#E5E7EB]",
  cancelled: "bg-gray-100 text-[#6B7280] border-[#E5E7EB]",

  admin: "bg-[#142B45] text-white border-[#142B45]",
  hr_manager: "bg-[#1C3A5C]/10 text-[#142B45] border-[#142B45]/25",
  supervisor: "bg-[#B99656]/15 text-[#8A6B2F] border-[#B99656]/40",
  employee: "bg-[#F5F6F7] text-[#343A40] border-[#E5E7EB]",
};

const labels: Record<string, string> = {
  active: "Active",
  on_leave: "On Leave",
  inactive: "Inactive",
  terminated: "Terminated",
  present: "Present",
  absent: "Absent",
  half_day: "Half Day",
  late: "Late",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
  planned: "Planned",
  on_hold: "On Hold",
  completed: "Completed",
  full_time: "Full Time",
  contract: "Contract",
  daily_wage: "Daily Wage",
  admin: "Administrator",
  hr_manager: "HR Manager",
  supervisor: "Site Supervisor",
  employee: "Employee",
};

interface StatusBadgeProps {
  value: string;
  className?: string;
}

export function StatusBadge({ value, className }: StatusBadgeProps) {
  const style =
    badgeStyles[value] || "bg-[#F5F6F7] text-[#343A40] border-[#E5E7EB]";
  const label = labels[value] || value.replace(/_/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-semibold border whitespace-nowrap",
        style,
        className
      )}
    >
      {label}
    </span>
  );
}
