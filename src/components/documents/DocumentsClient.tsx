"use client";

import { useState, useMemo, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  X,
  AlertCircle,
  Search,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { deleteDocumentAction } from "@/app/dashboard/actions";
import type { DocumentCategory, EmployeeDocument } from "@/lib/types";

interface DocumentsClientProps {
  documents: EmployeeDocument[];
  employees: Array<{ id: string; full_name: string; employee_code: string }>;
  canManage: boolean;
  userId: string;
}

const categoryLabels: Record<DocumentCategory, string> = {
  id_proof: "Government ID Proof",
  joining_letter: "Joining / Appointment Letter",
  police_verification: "Police Verification",
  medical_fitness: "Medical Fitness Certificate",
  skill_certificate: "Technical / Driving License",
  contract_agreement: "Contract Agreement",
  other: "Other Document",
};

export function DocumentsClient({
  documents,
  employees,
  canManage,
  userId,
}: DocumentsClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EmployeeDocument | null>(
    null
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    employee_id: employees[0]?.id || "",
    title: "",
    category: "id_proof" as DocumentCategory,
    expiry_date: "",
  });
  const [file, setFile] = useState<File | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((doc) => {
      if (catFilter !== "all" && doc.category !== catFilter) return false;
      if (q) {
        const hay = `${doc.title} ${doc.file_name} ${doc.employees?.full_name || ""} ${doc.employees?.employee_code || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [documents, search, catFilter]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.employee_id || !form.title.trim() || !file) {
      setError("Please select an employee, document title, and file.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${form.employee_id}/${Date.now()}-${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from("employee-documents")
        .upload(filePath, file, { upsert: false });

      if (uploadErr) {
        setError(uploadErr.message);
        setBusy(false);
        return;
      }

      const { error: insertErr } = await supabase
        .from("employee_documents")
        .insert({
          employee_id: form.employee_id,
          title: form.title.trim(),
          category: form.category,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          mime_type: file.type || "application/octet-stream",
          expiry_date: form.expiry_date || null,
          uploaded_by: userId,
        });

      if (insertErr) {
        setError(insertErr.message);
        setBusy(false);
        return;
      }

      setUploadOpen(false);
      setForm((f) => ({ ...f, title: "", expiry_date: "" }));
      setFile(null);
      router.refresh();
    } catch {
      setError("Document upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async (doc: EmployeeDocument) => {
    const supabase = createClient();
    const { data, error: urlErr } = await supabase.storage
      .from("employee-documents")
      .createSignedUrl(doc.file_path, 60);

    if (!urlErr && data?.signedUrl) {
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    await deleteDocumentAction({
      id: deleteTarget.id,
      file_path: deleteTarget.file_path,
    });
    setBusy(false);
    setDeleteTarget(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
              <FileText size={18} />
            </div>
            <div>
              <h2
                className="text-base font-bold text-[#142B45]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Compliance &amp; Personnel Documents ({filtered.length})
              </h2>
              <p className="text-xs text-[#6B7280]">
                Store ID proofs, police verification, licenses, and appointment letters in Supabase Storage.
              </p>
            </div>
          </div>

          {canManage && (
            <Button
              variant="gold"
              size="sm"
              disabled={employees.length === 0}
              onClick={() => {
                setError("");
                setUploadOpen(true);
              }}
            >
              <Upload size={15} className="mr-1.5" />
              Upload Document
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#E5E7EB]">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search document title or employee..."
              className="w-full pl-8 pr-3 py-2 rounded border border-[#E5E7EB] text-xs text-[#142B45]"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded border border-[#E5E7EB] text-xs text-[#142B45]"
          >
            <option value="all">All Document Categories</option>
            {Object.entries(categoryLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F6F7] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-4">Document Title</th>
                <th className="py-3.5 px-4">Employee</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Expiry</th>
                <th className="py-3.5 px-4">Uploaded</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#6B7280]">
                    No documents uploaded yet.
                  </td>
                </tr>
              ) : (
                filtered.map((doc) => (
                  <tr key={doc.id} className="hover:bg-[#F5F6F7]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#142B45] text-sm">
                        {doc.title}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">{doc.file_name}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#142B45]">
                        {doc.employees?.full_name || "Employee"}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {doc.employees?.employee_code}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#142B45]/5 text-[#142B45] font-semibold">
                        {categoryLabels[doc.category] || doc.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#6B7280]">
                      {doc.expiry_date || "No expiry"}
                    </td>
                    <td className="py-3.5 px-4 text-[#6B7280]">
                      {new Date(doc.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDownload(doc)}
                          className="p-1.5 rounded border border-[#E5E7EB] text-[#142B45] hover:border-[#B99656] cursor-pointer"
                          title="Download / View"
                        >
                          <Download size={14} />
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(doc)}
                            className="p-1.5 rounded border border-[#E5E7EB] text-red-700 hover:border-red-300 hover:bg-red-50 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Modal */}
      {uploadOpen && (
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
                Upload Employee Document
              </h3>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="text-[#6B7280] hover:text-[#142B45]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Employee *
                </label>
                <select
                  value={form.employee_id}
                  onChange={(e) =>
                    setForm({ ...form, employee_id: e.target.value })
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
                  Document Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Heavy Commercial Driving License"
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as DocumentCategory,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  >
                    {Object.entries(categoryLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={form.expiry_date}
                    onChange={(e) =>
                      setForm({ ...form, expiry_date: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  File (PDF, PNG, JPG) *
                </label>
                <input
                  type="file"
                  required
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-xs text-[#142B45] bg-[#F5F6F7]"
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
                  onClick={() => setUploadOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={busy}>
                  {busy ? "Uploading..." : "Upload File"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Document"
        description={`Remove "${deleteTarget?.title}" permanently from Supabase Storage?`}
        confirmLabel="Delete Document"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
