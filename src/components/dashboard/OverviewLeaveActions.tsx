"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { reviewLeaveRequestAction } from "@/app/dashboard/actions";

interface OverviewLeaveActionsProps {
  leaveId: string;
  canReview: boolean;
}

export function OverviewLeaveActions({
  leaveId,
  canReview,
}: OverviewLeaveActionsProps) {
  const [busy, setBusy] = useState(false);

  if (!canReview) return null;

  const handleAction = async (status: "approved" | "rejected") => {
    setBusy(true);
    await reviewLeaveRequestAction({ id: leaveId, status });
    setBusy(false);
  };

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        disabled={busy}
        onClick={() => handleAction("approved")}
        title="Approve"
        className="w-7 h-7 rounded border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
      >
        <Check size={14} />
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => handleAction("rejected")}
        title="Reject"
        className="w-7 h-7 rounded border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
      >
        <X size={14} />
      </button>
    </div>
  );
}
