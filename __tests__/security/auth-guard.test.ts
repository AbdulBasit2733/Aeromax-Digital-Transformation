import { describe, it, expect, vi, beforeEach } from "vitest";
import { assertAdminSession } from "@/lib/auth-guard";
import { createProductAction, deleteProductAction } from "@/actions/products";
import { getInquiriesAction } from "@/actions/inquiries";
import { getSecurityDataAction } from "@/actions/security";

vi.mock("@/auth", () => ({
  auth: vi.fn(),
}));

// Mock next/cache revalidatePath
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { auth } from "@/auth";

type MockSessionType = Awaited<ReturnType<typeof auth>>;

function setMockSession(session: unknown) {
  vi.mocked(auth).mockResolvedValueOnce(session as unknown as MockSessionType);
}

describe("Security Hardening: Auth Guard & Server Action Protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("assertAdminSession()", () => {
    it("rejects when no active session exists", async () => {
      setMockSession(null);

      await expect(assertAdminSession()).rejects.toThrow(
        "Unauthorized: Administrative session required."
      );
    });

    it("rejects when session user role is not admin", async () => {
      setMockSession({
        user: { email: "member@example.com", role: "viewer" },
      });

      await expect(assertAdminSession()).rejects.toThrow(
        "Unauthorized: Administrative session required."
      );
    });

    it("succeeds when authenticated with admin role", async () => {
      const mockAdmin = {
        user: { email: "admin@aeromaxengineering.com", role: "admin" },
      };
      setMockSession(mockAdmin);

      const session = await assertAdminSession();
      expect(session.user.role).toBe("admin");
      expect(session.user.email).toBe("admin@aeromaxengineering.com");
    });
  });

  describe("Administrative Server Actions Enforcement", () => {
    it("denies unauthenticated product creation via createProductAction", async () => {
      setMockSession(null);

      const result = await createProductAction({
        title: "Malicious Injection Unit",
        category: "Industrial",
        brand: "Unknown",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("Unauthorized: Administrative session required.");
    });

    it("denies unauthenticated product deletion via deleteProductAction", async () => {
      setMockSession(null);

      const result = await deleteProductAction("industrial-chiller-50tr");

      expect(result.success).toBe(false);
      expect(result.error).toContain("Unauthorized: Administrative session required.");
    });

    it("denies unauthenticated lead query via getInquiriesAction", async () => {
      setMockSession(null);

      const result = await getInquiriesAction();

      expect(result.success).toBe(false);
      expect(result.error).toContain("Unauthorized: Administrative session required.");
    });

    it("denies unauthenticated telemetry access via getSecurityDataAction", async () => {
      setMockSession(null);

      const result = await getSecurityDataAction();

      expect(result.success).toBe(false);
      expect(result.error).toContain("Unauthorized: Administrative session required.");
    });
  });
});
