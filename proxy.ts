import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authRateLimiter, getClientIp } from "@/lib/rate-limit";

// Next.js 16 Proxy convention (replaces deprecated middleware)
export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const ip = getClientIp(req.headers);

  // 1. Rate limit authentication endpoints and admin login POST/GET
  if (pathname.startsWith("/api/auth") || pathname === "/admin/login") {
    // Strictly limit POST requests to auth callback / signin
    if (req.method === "POST" || pathname.includes("callback")) {
      const rateLimit = await authRateLimiter.check(`auth:${ip}`);
      if (!rateLimit.success) {
        const res = new NextResponse(
          JSON.stringify({
            error: "Too many sign-in attempts. Please try again later.",
            retryAfter: rateLimit.retryAfter,
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": String(rateLimit.retryAfter),
              "X-RateLimit-Limit": String(rateLimit.limit),
              "X-RateLimit-Remaining": "0",
              "X-RateLimit-Reset": String(rateLimit.reset),
            },
          }
        );
        applySecurityHeaders(res, pathname.startsWith("/admin"));
        return res;
      }
    }
  }

  // 2. Admin Route Protection
  const sessionToken =
    req.cookies.get("authjs.session-token")?.value ||
    req.cookies.get("__Secure-authjs.session-token")?.value ||
    req.cookies.get("next-auth.session-token")?.value ||
    req.cookies.get("__Secure-next-auth.session-token")?.value;

  const isAuthenticated = Boolean(sessionToken);

  // If visiting login while already authenticated -> redirect to dashboard
  if (pathname === "/admin/login") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    const response = NextResponse.next();
    applySecurityHeaders(response, true);
    return response;
  }

  // If visiting protected admin route without session -> redirect to login
  if (pathname.startsWith("/admin")) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/admin/login", req.url);
      // Open redirect validation: only allow relative callback paths starting with /admin
      let callback = pathname;
      if (searchParams.toString()) {
        callback += `?${searchParams.toString()}`;
      }
      if (callback.startsWith("/admin") && !callback.startsWith("//")) {
        loginUrl.searchParams.set("callbackUrl", callback);
      }
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();
  applySecurityHeaders(response, pathname.startsWith("/admin"));
  return response;
}

function applySecurityHeaders(res: NextResponse, isAdmin = false) {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (isAdmin) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/auth/:path*",
  ],
};
