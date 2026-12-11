"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AlertCircle, Lock, Mail, LogIn, Database } from "lucide-react";

interface LoginFormProps {
  supabaseReady: boolean;
  redirectTo?: string;
  initialError?: string;
}

export function LoginForm({
  supabaseReady,
  redirectTo = "/dashboard",
  initialError = "",
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    initialError === "admin_only"
      ? "Admin access only. Please sign in with an Administrator account."
      : ""
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!supabaseReady) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError("Please enter your admin email address and password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Unable to authenticate right now. Please check your Supabase connection.");
    } finally {
      setLoading(false);
    }
  };

  if (!supabaseReady) {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded bg-amber-50 border border-amber-200 flex items-start gap-3">
          <Database size={20} className="text-amber-800 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-[#142B45]">
              Connect Your Supabase Project
            </h3>
            <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
              Configure <code>.env.local</code> with your Supabase URL and keys,
              then run <code>supabase/migrations/001_init_schema.sql</code> and{" "}
              <code>supabase/seed.sql</code>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label
          htmlFor="email"
          className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1.5"
        >
          Admin Email <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Mail
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]"
          />
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@ridhimanvikaenterprises.com"
            className="w-full pl-10 pr-4 py-2.5 rounded border border-[#E5E7EB] bg-white text-sm text-[#142B45] placeholder:text-[#6B7280]/60 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45] transition-colors"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1.5"
        >
          Password <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Lock
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]"
          />
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            className="w-full pl-10 pr-4 py-2.5 rounded border border-[#E5E7EB] bg-white text-sm text-[#142B45] placeholder:text-[#6B7280]/60 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45] transition-colors"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs font-medium"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 bg-[#142B45] text-white px-6 py-3 rounded font-bold text-sm tracking-wide hover:bg-[#1C3A5C] hover:shadow-md active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50"
      >
        <LogIn size={16} />
        <span>{loading ? "Signing In..." : "Sign In to Staff Directory"}</span>
      </button>
    </form>
  );
}
