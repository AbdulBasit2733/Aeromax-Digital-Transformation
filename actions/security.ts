"use server";

import { store, SecurityLog } from "@/lib/store";
import { authRateLimiter, contactRateLimiter } from "@/lib/rate-limit";
import { ActionResult } from "@/actions/inquiries";
import { assertAdminSession } from "@/lib/auth-guard";

export interface SecurityTelemetry {
  logs: SecurityLog[];
  rateLimiting: {
    auth: {
      windowMinutes: number;
      maxAttempts: number;
      activeTrackers: { key: string; count: number; blockedUntil?: number }[];
    };
    contact: {
      windowMinutes: number;
      maxAttempts: number;
      activeTrackers: { key: string; count: number; blockedUntil?: number }[];
    };
  };
  securityPosture: { check: string; status: string; level: string }[];
}

/**
 * Server Action: Fetch real-time security telemetry and audit logs
 */
export async function getSecurityDataAction(): Promise<ActionResult<SecurityTelemetry>> {
  try {
    await assertAdminSession();
    const logs = await store.getSecurityLogs();
    const authBuckets = authRateLimiter.getStoreSummary();
    const contactBuckets = contactRateLimiter.getStoreSummary();

    const telemetry: SecurityTelemetry = {
      logs,
      rateLimiting: {
        auth: {
          windowMinutes: 15,
          maxAttempts: 5,
          activeTrackers: authBuckets,
        },
        contact: {
          windowMinutes: 10,
          maxAttempts: 5,
          activeTrackers: contactBuckets,
        },
      },
      securityPosture: [
        { check: "HTTP-Only Session Cookies", status: "Active", level: "high" },
        { check: "SameSite Cookie Policy (Lax)", status: "Active", level: "high" },
        { check: "Bcrypt Constant-Time Verification", status: "Active", level: "high" },
        { check: "Server Action Token Validation", status: "Active", level: "high" },
        { check: "Sliding-Window Rate Limiting", status: "Active", level: "high" },
        { check: "X-Frame-Options (DENY Clickjacking)", status: "Active", level: "medium" },
        { check: "X-Content-Type-Options (nosniff)", status: "Active", level: "medium" },
        { check: "Open-Redirect Callback Sanitization", status: "Active", level: "high" },
      ],
    };

    return { success: true, data: telemetry };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load security telemetry.",
    };
  }
}
