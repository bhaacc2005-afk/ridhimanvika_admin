"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { UserCog, Plus, X, AlertCircle, Shield } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  updateUserProfileRoleAction,
  createPortalUserAction,
} from "@/app/dashboard/actions";
import type { UserProfile, UserRole } from "@/lib/types";

interface UsersClientProps {
  users: UserProfile[];
  currentUserId: string;
  isAdmin: boolean;
  serviceRoleReady: boolean;
}

export function UsersClient({
  users,
  currentUserId,
  isAdmin,
  serviceRoleReady,
}: UsersClientProps) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "supervisor" as UserRole,
  });

  const handleRoleUpdate = async (
    user: UserProfile,
    role: UserRole,
    is_active: boolean
  ) => {
    setBusyId(user.id);
    setError("");
    setMessage("");
    const res = await updateUserProfileRoleAction({
      id: user.id,
      role,
      is_active,
      full_name: user.full_name,
    });
    setBusyId(null);
    if (res.error) {
      setError(res.error);
    } else {
      setMessage(`Updated permissions for ${user.full_name}.`);
      router.refresh();
    }
  };

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.full_name.trim() || !form.email.trim() || form.password.length < 6) {
      setError("Full name, valid email, and a password of at least 6 characters are required.");
      return;
    }

    setCreating(true);
    const res = await createPortalUserAction(form);
    setCreating(false);
    if (res.error) {
      setError(res.error);
      return;
    }

    setCreateOpen(false);
    setForm({ full_name: "", email: "", password: "", role: "supervisor" });
    setMessage("Portal user account created.");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#142B45]/5 text-[#142B45] flex items-center justify-center">
            <UserCog size={18} />
          </div>
          <div>
            <h2
              className="text-base font-bold text-[#142B45]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Portal Users &amp; Role-Based Access ({users.length})
            </h2>
            <p className="text-xs text-[#6B7280]">
              Control Admin, HR Manager, Site Supervisor, and Employee permissions.
            </p>
          </div>
        </div>

        {isAdmin && (
          <Button
            variant="gold"
            size="sm"
            onClick={() => {
              setError("");
              setCreateOpen(true);
            }}
          >
            <Plus size={15} className="mr-1.5" />
            Add Portal User
          </Button>
        )}
      </div>

      {/* Role Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { role: "admin", desc: "Full access including user roles, company settings & deletions" },
          { role: "hr_manager", desc: "Manage employees, departments, attendance, leaves & documents" },
          { role: "supervisor", desc: "Record site attendance, review leaves & manage site staff" },
          { role: "employee", desc: "View directory, attendance, sites & submit leave requests" },
        ].map((item) => (
          <div
            key={item.role}
            className="bg-white border border-[#E5E7EB] rounded p-4 shadow-xs"
          >
            <StatusBadge value={item.role} />
            <p className="text-xs text-[#6B7280] mt-2 leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {message && (
        <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded p-3 font-medium">
          {message}
        </p>
      )}
      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-3 font-medium">
          {error}
        </p>
      )}

      <div className="bg-white border border-[#E5E7EB] rounded shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F6F7] border-b border-[#E5E7EB] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-xs">
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                return (
                  <tr key={u.id} className="hover:bg-[#F5F6F7]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#142B45] text-sm">
                        {u.full_name}{" "}
                        {isSelf && (
                          <span className="text-[10px] text-[#B99656] uppercase ml-1">
                            (You)
                          </span>
                        )}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-[#343A40]">{u.email}</td>
                    <td className="py-3.5 px-4">
                      {isAdmin && !isSelf ? (
                        <select
                          disabled={busyId === u.id}
                          value={u.role}
                          onChange={(e) =>
                            handleRoleUpdate(
                              u,
                              e.target.value as UserRole,
                              u.is_active
                            )
                          }
                          className="px-2.5 py-1.5 rounded border border-[#E5E7EB] bg-white text-xs text-[#142B45]"
                        >
                          <option value="admin">Administrator</option>
                          <option value="hr_manager">HR Manager</option>
                          <option value="supervisor">Site Supervisor</option>
                          <option value="employee">Employee</option>
                        </select>
                      ) : (
                        <StatusBadge value={u.role} />
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge value={u.is_active ? "active" : "inactive"} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isAdmin && !isSelf ? (
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() =>
                            handleRoleUpdate(u, u.role, !u.is_active)
                          }
                          className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                            u.is_active
                              ? "border-red-200 text-red-700 hover:bg-red-50"
                              : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          }`}
                        >
                          {u.is_active ? "Deactivate" : "Reactivate"}
                        </button>
                      ) : (
                        <span className="text-[#6B7280] inline-flex items-center gap-1">
                          <Shield size={13} className="text-[#B99656]" />
                          Protected
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {createOpen && (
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
                Create Portal Account
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-[#6B7280] hover:text-[#142B45]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              {!serviceRoleReady && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-800 text-xs">
                  <code>SUPABASE_SERVICE_ROLE_KEY</code> is not set in{" "}
                  <code>.env.local</code>. Users can still self-register on{" "}
                  <code>/login</code>, and you can assign their role here.
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) =>
                    setForm({ ...form, full_name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Temporary Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1">
                  Assigned Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value as UserRole })
                  }
                  className="w-full px-3 py-2 rounded border border-[#E5E7EB] text-sm text-[#142B45]"
                >
                  <option value="admin">Administrator</option>
                  <option value="hr_manager">HR Manager</option>
                  <option value="supervisor">Site Supervisor</option>
                  <option value="employee">Employee</option>
                </select>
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
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={creating || !serviceRoleReady}
                >
                  {creating ? "Creating..." : "Create Account"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
