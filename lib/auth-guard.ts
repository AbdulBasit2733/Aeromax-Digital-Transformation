import { auth } from "@/auth";

export interface AdminSession {
  user: {
    email: string;
    name?: string;
    role?: string;
  };
}

/**
 * Cryptographically verifies that the current caller has an active NextAuth admin session.
 * Throws an Error if unauthenticated, preventing Server Action execution.
 */
export async function assertAdminSession(): Promise<AdminSession> {
  const session = await auth();
  const user = session?.user as { email?: string | null; name?: string | null; role?: string } | undefined;
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized: Administrative session required.");
  }
  return session as unknown as AdminSession;
}
