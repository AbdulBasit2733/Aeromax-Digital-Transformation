"use client";

import React, { useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useFeedback } from "@/context/feedback-context";
import { Lock, Mail, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";
  const { showError, showSuccess } = useFeedback();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim(),
        password,
      });

      if (!res || res.error) {
        showError({
          title: "Access Denied",
          message:
            "Invalid credentials provided. Authentication attempts are rate-limited and logged for security compliance.",
          details: res?.error ? `Auth error code: ${res.error}` : undefined,
        });
      } else {
        showSuccess({
          title: "Access Granted",
          message: "Authentication verified. Initializing administrative console...",
        });
        router.push(callbackUrl.startsWith("/admin") ? callbackUrl : "/admin");
        router.refresh();
      }
    } catch (err: unknown) {
      showError({
        title: "Security Exception",
        message: "Failed to establish secure session. Please check your network.",
        details: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAutofillDemo = () => {
    setEmail("admin@aeromaxengineering.com");
    setPassword("Aeromax@Admin2025!");
  };

  return (
    <div className="bg-[#1d2339] border border-slate-700/80 rounded-2xl shadow-2xl p-8 sm:p-10 space-y-6">
      <form onSubmit={handleLogin} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Administrator Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Mail className="h-4 w-4" />
            </div>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aeromaxengineering.com"
              className="w-full h-11 pl-10 pr-3 text-sm bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#d99a36] focus:border-transparent transition-all"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Password
            </label>
            <span className="text-[10px] text-slate-500">Bcrypt Protected</span>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Lock className="h-4 w-4" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full h-11 pl-10 pr-10 text-sm bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#d99a36] focus:border-transparent transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={loading}
            variant="amber"
            className="w-full h-11 text-xs font-bold uppercase tracking-wider shadow-lg"
          >
            {loading ? "Authenticating Session..." : "Sign In to Console"}
          </Button>
        </div>
      </form>

      {/* Development-Only Demo Credential Autofill */}
      {process.env.NODE_ENV !== "production" && (
        <div className="pt-4 border-t border-slate-800 text-center space-y-2">
          <p className="text-[11px] text-slate-400">
            Development credentials configured in <code className="text-[#d99a36]">.env.local</code>
          </p>
          <button
            type="button"
            onClick={handleAutofillDemo}
            className="text-[11px] font-semibold text-[#d99a36] hover:underline"
          >
            Fill Default Admin Credentials
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-[#131726] text-white flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Engineering Grid */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="text-center space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-slate-400 hover:text-[#d99a36] transition-colors mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Website
          </Link>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d99a36]/10 border border-[#d99a36]/30 shadow-inner p-3">
            <Image
              src="/logo_2.webp"
              alt="Aeromax Engineering Logo"
              width={40}
              height={40}
              className="h-full w-full object-contain brightness-0 invert"
              priority
            />
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-normal text-white">
            Aeromax Admin Portal
          </h1>
          <p className="text-xs text-slate-400 tracking-wide uppercase">
            Authorized Personnel & Lead Management Access
          </p>
        </div>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="bg-[#1d2339] p-8 rounded-2xl text-center text-xs text-slate-400">
                Loading secure login console...
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>

        <div className="mt-8 text-center text-xs text-slate-500 space-y-1">
          <p>Protected by rate limiting & encrypted session cookies.</p>
          <p>Unauthorized access attempts are audited and logged.</p>
        </div>
      </div>
    </div>
  );
}
