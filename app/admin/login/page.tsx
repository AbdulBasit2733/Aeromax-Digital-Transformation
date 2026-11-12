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
  const [capsLock, setCapsLock] = useState(false);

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

  return (
    <div className="bg-white shadow-card border border-deep-purple/15 rounded-3xl shadow-card p-5 min-[400px]:p-6 sm:p-10 space-y-6">
      <form onSubmit={handleLogin} className="space-y-5">
        <div className="space-y-1.5">
          <label htmlFor="admin-email" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
            Administrator Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-deep-purple/50">
              <Mail className="h-4 w-4" />
            </div>
            <input
              id="admin-email"
              type="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aeromaxengineering.com"
              className="w-full h-12 sm:h-11 pl-10 pr-3 text-base sm:text-sm bg-warm-cream border border-deep-purple/15 rounded-lg text-deep-purple placeholder-deep-purple/40 focus:outline-none focus:ring-2 focus:ring-vibrant-purple/20 focus:border-vibrant-purple transition-all"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="admin-password" className="text-xs font-semibold uppercase tracking-wider text-deep-purple/80">
              Password
            </label>
            <span className="text-[10px] text-deep-purple/60">Bcrypt Protected</span>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-deep-purple/50">
              <Lock className="h-4 w-4" />
            </div>
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
              onBlur={() => setCapsLock(false)}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full h-12 sm:h-11 pl-10 pr-12 text-base sm:text-sm bg-warm-cream border border-deep-purple/15 rounded-lg text-deep-purple placeholder-deep-purple/40 focus:outline-none focus:ring-2 focus:ring-vibrant-purple/20 focus:border-vibrant-purple transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-deep-purple/60 hover:text-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vibrant-purple/40"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {capsLock && (
            <p role="status" className="text-xs font-semibold text-amber-700">
              Caps Lock is on.
            </p>
          )}
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={loading}
            variant="default"
            className="w-full h-12 sm:h-11 text-xs font-bold uppercase tracking-wider shadow-pill"
          >
            {loading ? "Authenticating Session..." : "Sign In to Console"}
          </Button>
        </div>
      </form>

    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-dvh bg-warm-cream text-deep-purple flex flex-col justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8 relative overflow-hidden">
      {/* Background Engineering Grid */}
      <div
        className="absolute inset-0 opacity-100 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(33,13,53,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(33,13,53,0.06) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="text-center space-y-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs uppercase tracking-widest text-deep-purple/60 hover:text-vibrant-purple transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Website
          </Link>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-soft-lavender/40 border border-soft-lavender shadow-inner p-3">
            <Image
              src="/logo_2.webp"
              alt="Aeromax Engineering Logo"
              width={40}
              height={40}
              className="h-full w-full object-contain"
              priority
            />
          </div>

          <h1 className="text-2xl sm:text-3xl font-display font-extrabold font-normal text-deep-purple">
            Aeromax Admin Portal
          </h1>
          <p className="text-xs text-deep-purple/60 tracking-wide uppercase">
            Authorized Personnel & Lead Management Access
          </p>
        </div>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="bg-white shadow-card p-8 rounded-2xl text-center text-xs text-deep-purple/60 border border-deep-purple/15">
                Loading secure login console...
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>

        <div className="mt-8 text-center text-xs text-deep-purple/60 space-y-1">
          <p>Protected by rate limiting & encrypted session cookies.</p>
          <p>Unauthorized access attempts are audited and logged.</p>
        </div>
      </div>
    </div>
  );
}
