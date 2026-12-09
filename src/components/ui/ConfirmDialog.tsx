"use client";

import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loading = false,
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B45]/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-white border border-[#E5E7EB] rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        <div className="h-[3px] bg-[#B99656]" />
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${
                  danger
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-[#142B45]/10 text-[#142B45]"
                }`}
              >
                <AlertTriangle size={20} />
              </div>
              <h3
                id="confirm-dialog-title"
                className="text-base font-bold text-[#142B45]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="text-[#6B7280] hover:text-[#142B45] p-1 rounded"
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>
          </div>
          <p className="mt-4 text-sm text-[#6B7280] leading-relaxed">
            {description}
          </p>
          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-[#E5E7EB]">
            <Button
              variant="secondary"
              size="sm"
              onClick={onCancel}
              disabled={loading}
            >
              {cancelLabel}
            </Button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`px-4 py-2 text-sm font-semibold rounded transition-all cursor-pointer disabled:opacity-50 ${
                danger
                  ? "bg-red-700 text-white hover:bg-red-800"
                  : "bg-[#142B45] text-white hover:bg-[#1C3A5C]"
              }`}
            >
              {loading ? "Processing..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
