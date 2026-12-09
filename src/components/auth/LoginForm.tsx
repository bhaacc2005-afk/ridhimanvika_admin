"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AlertCircle, Lock, Mail, User, LogIn, UserPlus, Database } from "lucide-react";

interface LoginFormProps {
  supabaseReady: boolean;
  redirectTo?: string;
}

export function LoginForm({ supabaseReady, redirectTo = "/dashboard" }: LoginFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!supabaseReady) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError("Please enter your official email address and password.");
      return;
    }

    if (mode === "register" && !fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "signin") {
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
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (data.session) {
          router.push(redirectTo);
          router.refresh();
        } else {
          setInfo(
            "Account created. Please check your email for verification or sign in if email confirmation is disabled."
          );
          setMode("signin");
        }
      }
    } catch {
      setError("Unable to authenticate right now. Please verify your Supabase connection.");
    } finally {
      setLoading(false);
    }
  };

  if (!supabaseReady) {
    return (
      <div className="space-y-5">
        <div className="p-4 rounded bg-amber-50 border border-amber-200 flex items-start gap-3">
          <Database size={20} className="text-amber-800 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-[#142B45]">
              Connect Your Supabase Project
            </h3>
            <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
              This Employee Management Portal persists all authentication, employees,
              attendance, leaves, sites, and documents in Supabase PostgreSQL.
            </p>
          </div>
        </div>

        <ol className="space-y-3 text-xs text-[#343A40] bg-[#F5F6F7] border border-[#E5E7EB] rounded p-5">
          <li>
            <span className="font-bold text-[#142B45]">1. Run SQL Migration:</span>{" "}
            Execute{" "}
            <code className="px-1.5 py-0.5 bg-white border border-[#E5E7EB] rounded text-[#142B45]">
              supabase/migrations/001_init_schema.sql
            </code>{" "}
            and{" "}
            <code className="px-1.5 py-0.5 bg-white border border-[#E5E7EB] rounded text-[#142B45]">
              supabase/seed.sql
            </code>{" "}
            in your Supabase SQL Editor.
          </li>
          <li>
            <span className="font-bold text-[#142B45]">2. Configure .env.local:</span>{" "}
            Copy{" "}
            <code className="px-1.5 py-0.5 bg-white border border-[#E5E7EB] rounded text-[#142B45]">
              .env.example
            </code>{" "}
            to{" "}
            <code className="px-1.5 py-0.5 bg-white border border-[#E5E7EB] rounded text-[#142B45]">
              .env.local
            </code>{" "}
            and set{" "}
            <code className="px-1.5 py-0.5 bg-white border border-[#E5E7EB] rounded text-[#142B45]">
              NEXT_PUBLIC_SUPABASE_URL
            </code>
            ,{" "}
            <code className="px-1.5 py-0.5 bg-white border border-[#E5E7EB] rounded text-[#142B45]">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>
            , and{" "}
            <code className="px-1.5 py-0.5 bg-white border border-[#E5E7EB] rounded text-[#142B45]">
              SUPABASE_SERVICE_ROLE_KEY
            </code>
            .
          </li>
          <li>
            <span className="font-bold text-[#142B45]">3. Restart Dev Server:</span>{" "}
            Reload this page and register your first user (automatically assigned the{" "}
            <strong>Admin</strong> role).
          </li>
        </ol>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="flex border border-[#E5E7EB] rounded p-1 bg-[#F5F6F7]">
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setError("");
          }}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded transition-all cursor-pointer ${
            mode === "signin"
              ? "bg-[#142B45] text-white shadow-xs"
              : "text-[#6B7280] hover:text-[#142B45]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError("");
          }}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded transition-all cursor-pointer ${
            mode === "register"
              ? "bg-[#142B45] text-white shadow-xs"
              : "text-[#6B7280] hover:text-[#142B45]"
          }`}
        >
          Register Account
        </button>
      </div>

      {mode === "register" && (
        <div>
          <label
            htmlFor="fullName"
            className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1.5"
          >
            Full Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]"
            />
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rajesh Kumar"
              className="w-full pl-10 pr-4 py-2.5 rounded border border-[#E5E7EB] bg-white text-sm text-[#142B45] placeholder:text-[#6B7280]/60 focus:border-[#142B45] focus:ring-1 focus:ring-[#142B45] transition-colors"
            />
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block text-xs font-bold text-[#142B45] uppercase tracking-wider mb-1.5"
        >
          Official Email <span className="text-red-500">*</span>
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
            placeholder="name@ridhimanvikaenterprises.com"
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
            placeholder="Enter your password"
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

      {info && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-emerald-800 text-xs font-medium">
          {info}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 bg-[#142B45] text-white px-6 py-3 rounded font-bold text-sm tracking-wide hover:bg-[#1C3A5C] hover:shadow-md active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50"
      >
        {mode === "signin" ? <LogIn size={16} /> : <UserPlus size={16} />}
        <span>
          {loading
            ? "Authenticating..."
            : mode === "signin"
            ? "Sign In to Dashboard"
            : "Create Portal Account"}
        </span>
      </button>

      {mode === "register" && (
        <p className="text-[11px] text-[#6B7280] text-center leading-relaxed">
          Note: The first registered account is automatically provisioned as{" "}
          <strong className="text-[#142B45]">Administrator</strong>; subsequent
          accounts can be assigned roles under User Management.
        </p>
      )}
    </form>
  );
}
