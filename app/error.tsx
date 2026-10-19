"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1d2339] text-white px-4">
      <div className="max-w-md w-full text-center space-y-6 p-8 bg-[#252d49] border border-slate-700 rounded-xl shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
          <AlertCircle className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-[#d99a36] font-semibold">
            System Notice
          </p>
          <h1 className="text-2xl font-serif text-white">An unexpected error occurred</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {error.message || "We encountered an issue processing your request. Please try again or return to the main portal."}
          </p>
          {error.digest && (
            <p className="text-xs font-mono text-slate-500">Digest: {error.digest}</p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-center">
          <Button
            variant="amber"
            onClick={() => reset()}
            className="flex items-center justify-center gap-2"
          >
            <RefreshCw className="h-4 w-4" /> Try Again
          </Button>
          <Button
            variant="outline"
            asChild
            className="border-slate-600 text-white hover:bg-slate-800"
          >
            <Link href="/" className="flex items-center justify-center gap-2">
              <Home className="h-4 w-4" /> Return Home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
