import { ShieldCheck, Building2, MapPin, CheckCircle2 } from "lucide-react";
import { companyInfo } from "@/data/company";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "@/components/auth/LoginForm";

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Brand Panel - Ridhimanvika Navy + Gold Accent */}
      <section className="lg:col-span-6 relative bg-[#142B45] text-white overflow-hidden flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        <div className="absolute inset-0 bg-gradient-to-br from-[#142B45] via-[#1C3A5C] to-[#252B33]" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, transparent, transparent 40px, #ffffff 40px, #ffffff 41px)",
          }}
        />
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#B99656]" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-white/10 border border-white/15 text-[#B99656] text-xs sm:text-sm font-bold uppercase tracking-[0.14em]">
            M/S Ridhimanvika Enterprises
          </div>

          <h1
            className="mt-8 text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-white leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Admin Staff
            <br />
            Directory Portal
          </h1>

          <p className="mt-5 text-sm sm:text-base text-gray-200 leading-relaxed max-w-lg">
            Private administrative directory for maintaining M/S Ridhimanvika
            Enterprises staff records across all operational service divisions.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-gray-200">
            {[
              "Admin-only access protected by Supabase Authentication",
              "Store staff name, employee ID, phone number, and working field",
              "Instant search and filtering by service division",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2
                  size={17}
                  className="text-[#B99656] mt-0.5 shrink-0"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-gray-300">
          <div className="flex items-center gap-2">
            <Building2 size={15} className="text-[#B99656] shrink-0" />
            <span className="font-semibold text-white">
              {companyInfo.registeredName}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-300">
            <MapPin size={14} className="text-[#B99656] shrink-0" />
            <span>Bandlaguda, Rajendranagar, Hyderabad</span>
          </div>
        </div>
      </section>

      {/* Right Sign-In Card */}
      <section className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-16 bg-[#F5F6F7]">
        <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-xl p-7 sm:p-9 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded bg-[#142B45]/10 text-[#142B45] flex items-center justify-center">
              <ShieldCheck size={18} />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#B99656]">
              Administrator Only
            </span>
          </div>
          <h2
            className="text-2xl font-bold text-[#142B45] tracking-tight"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Staff Management Sign In
          </h2>
          <p className="text-xs text-[#6B7280] mt-1.5 mb-6 leading-relaxed">
            Sign in with your M/S Ridhimanvika Enterprises admin credentials.
          </p>

          <LoginForm
            supabaseReady={supabaseReady}
            redirectTo={params.redirect || "/dashboard"}
            initialError={params.error}
          />
        </div>
      </section>
    </div>
  );
}
